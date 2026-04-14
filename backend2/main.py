#!/usr/bin/env python3
"""
FastAPI Backend2 for Plant Disease Classification
Run with: uvicorn main:app --host 0.0.0.0 --port 5000 --reload
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import numpy as np
import torch
from PIL import Image
import io
import json
import time
import logging
from typing import List
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage
from dotenv import load_dotenv

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Plant Disease API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class PredictionResult(BaseModel):
    disease: str
    confidence: float
    class_id: int

class ModelInfo(BaseModel):
    classes: int
    input_size: str

class PredictionResponse(BaseModel):
    success: bool
    predictions: List[PredictionResult]
    model_info: ModelInfo
    processing_time: float

class RecommendationRequest(BaseModel):
    disease: str
    confidence: float
    plant_type: str

class AIRecommendation(BaseModel):
    treatment: str
    prevention: str
    fertilizers: List[str]
    watering_schedule: str
    general_care: str

class RecommendationResponse(BaseModel):
    success: bool
    recommendation: AIRecommendation
    confidence_level: str

class PlantDiseaseAPI:
    def __init__(self):
        self.model = None
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.class_names = None
        self.img_height = int(os.getenv("MODEL_INPUT_SIZE", "256"))
        self.img_width = self.img_height
        self.llm = None
        self.load_model()
        self.load_classes()
        self.setup_ai()
    
    def setup_ai(self):
        openai_api_key = os.getenv('OPENAI_API_KEY')
        if openai_api_key:
            self.llm = ChatOpenAI(
                model="gpt-3.5-turbo",
                temperature=0.7,
                openai_api_key=openai_api_key
            )
            logger.info("AI recommendations enabled")
        else:
            logger.warning("OpenAI API key not found - using fallback recommendations")
    
    def load_model(self):
        configured_path = os.getenv("MODEL_PATH", "model/plant_disease_model_torchscript.pt")
        model_path = configured_path

        if not os.path.isabs(model_path):
            model_path = os.path.join(os.path.dirname(__file__), model_path)

        # Fallbacks so existing project layout works without moving files.
        fallback_paths = [
            model_path,
            os.path.join(os.path.dirname(__file__), "model", "plant_disease_model_torchscript.pt"),
            os.path.join(os.path.dirname(__file__), "..", "plant_disease_model_torchscript.pt"),
        ]

        model_path = next((path for path in fallback_paths if os.path.exists(path)), None)

        if model_path is None:
            logger.error(f"Model not found. Checked: {fallback_paths}")
            raise FileNotFoundError("TorchScript model not found. Update MODEL_PATH in backend2/.env")
        
        logger.info(f"Loading model from {model_path}")
        self.model = torch.jit.load(model_path, map_location=self.device)
        self.model.eval()
        logger.info("Model loaded successfully")
    
    def load_classes(self):
        classes_file = "model/plant_disease_classes.json"
        
        if os.path.exists(classes_file):
            with open(classes_file, 'r') as f:
                self.class_names = json.load(f)
        else:
            self.class_names = [
                "Apple___Apple_scab", "Apple___Black_rot", "Apple___Cedar_apple_rust", "Apple___healthy",
                "Blueberry___healthy", "Cherry_(including_sour)___Powdery_mildew", "Cherry_(including_sour)___healthy",
                "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot", "Corn_(maize)___Common_rust_",
                "Corn_(maize)___Northern_Leaf_Blight", "Corn_(maize)___healthy", "Grape___Black_rot",
                "Grape___Esca_(Black_Measles)", "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)", "Grape___healthy",
                "Orange___Haunglongbing_(Citrus_greening)", "Peach___Bacterial_spot", "Peach___healthy",
                "Pepper,_bell___Bacterial_spot", "Pepper,_bell___healthy", "Potato___Early_blight",
                "Potato___Late_blight", "Potato___healthy", "Raspberry___healthy", "Soybean___healthy",
                "Squash___Powdery_mildew", "Strawberry___Leaf_scorch", "Strawberry___healthy",
                "Tomato___Bacterial_spot", "Tomato___Early_blight", "Tomato___Late_blight", "Tomato___Leaf_Mold",
                "Tomato___Septoria_leaf_spot", "Tomato___Spider_mites Two-spotted_spider_mite",
                "Tomato___Target_Spot", "Tomato___Tomato_Yellow_Leaf_Curl_Virus", "Tomato___Tomato_mosaic_virus",
                "Tomato___healthy"
            ]
            
            os.makedirs("model", exist_ok=True)
            with open(classes_file, 'w') as f:
                json.dump(self.class_names, f)
    
    def preprocess_image(self, image: Image.Image):
        image = image.resize((self.img_width, self.img_height))
        if image.mode != 'RGB':
            image = image.convert('RGB')

        img_array = np.array(image).astype(np.float32) / 255.0

        # NHWC -> NCHW and add batch dimension for Torch model input.
        img_array = np.transpose(img_array, (2, 0, 1))
        img_array = np.expand_dims(img_array, axis=0)
        return torch.from_numpy(img_array).to(self.device)
    
    async def predict(self, image: Image.Image):
        processed_img = self.preprocess_image(image)

        with torch.no_grad():
            outputs = self.model(processed_img)

            if isinstance(outputs, (tuple, list)):
                outputs = outputs[0]

            # Use softmax if the model output appears to be logits.
            if torch.any(outputs < 0) or torch.any(outputs > 1):
                probabilities = torch.softmax(outputs, dim=1)
            else:
                probabilities = outputs

            predictions = probabilities.detach().cpu().numpy()

        top_indices = np.argsort(predictions[0])[::-1][:3]
        
        results = []
        for idx in top_indices:
            class_name = self.class_names[idx]
            confidence = float(predictions[0][idx] * 100)
            display_name = class_name.replace('___', ' - ').replace('_', ' ')
            
            results.append(PredictionResult(
                disease=display_name,
                confidence=round(confidence, 2),
                class_id=int(idx)
            ))
        
        return results
    
    async def get_recommendations(self, disease: str, confidence: float, plant_type: str):
        if self.llm:
            try:
                prompt = f"""As an agricultural expert, provide detailed disease management recommendations for:

Disease: {disease}
Plant: {plant_type}
Confidence: {confidence}%

IMPORTANT: Provide comprehensive, specific, and actionable advice with measurements, product names, and timing. Format your response with clear section headers exactly as shown below:

TREATMENT
- List immediate actions needed (remove infected parts, specific fungicides/treatments with rates like "2 tablespoons per gallon")
- Include application frequency (e.g., "every 7-10 days")
- Specify timing (e.g., "spray in early morning")
- Mention organic alternatives
- Give step-by-step instructions

PREVENTION
- List 5-7 cultural practices to prevent disease recurrence
- Include crop rotation specifics (e.g., "3-year rotation away from tomatoes")
- Mention resistant varieties by name if applicable
- Specify spacing requirements (e.g., "24-36 inches apart")
- Include sanitation measures and tool sterilization
- Mention environmental controls

FERTILIZERS
- List specific NPK ratios (e.g., "10-10-10" or "5-10-10")
- Include application rates (e.g., "2 tablespoons per plant monthly")
- Mention micronutrients needed (calcium, potassium, etc.)
- Provide both chemical and organic options
- Specify application timing

WATERING
- Give specific frequency (e.g., "2-3 times per week")
- Specify amount (e.g., "1-1.5 inches per week")
- Recommend irrigation method (drip, soaker hose, etc.)
- Mention optimal timing (e.g., "early morning 6-9 AM")
- Include weather-based adjustments

GENERAL CARE
- Provide daily monitoring checklist
- Include weekly tasks
- Mention monthly maintenance
- Specify environmental conditions (temperature, humidity)
- Give pruning and spacing advice

Be very specific and detailed. Farmers need actionable steps with exact measurements and timing."""

                messages = [
                    SystemMessage(content="You are an expert agricultural pathologist with 20+ years of field experience. Provide detailed, scientific, yet practical farming advice with specific product names, measurements, and timing."),
                    HumanMessage(content=prompt)
                ]
                
                response = await self.llm.ainvoke(messages)
                logger.info(f"AI Response received, length: {len(response.content)}")
                return self.parse_ai_response(response.content, disease, plant_type)
                
            except Exception as e:
                logger.error(f"AI recommendation failed: {e}")
        
        return self.get_fallback_recommendations(disease, plant_type)
    
    def parse_ai_response(self, ai_response: str, disease: str, plant_type: str):
        """Parse the AI response and extract recommendations by section"""
        
        # Default values in case parsing fails
        treatment = "Apply appropriate treatment based on disease type."
        prevention = "Maintain good plant hygiene and proper spacing."
        fertilizers = ["Balanced NPK fertilizer"]
        watering = "Water at soil level to avoid leaf wetness."
        general_care = "Monitor plants regularly for early detection."
        
        try:
            # Split response into lines
            lines = ai_response.split('\n')
            
            current_section = None
            section_content = {
                "treatment": [],
                "prevention": [],
                "fertilizer": [],
                "watering": [],
                "care": []
            }
            
            # Parse line by line and accumulate content for each section
            for line in lines:
                line_stripped = line.strip()
                if not line_stripped:
                    continue
                    
                lower_line = line_stripped.lower()
                
                # Detect section headers
                if any(keyword in lower_line for keyword in ['treatment', 'immediate action']):
                    if 'treatment' in lower_line or 'immediate' in lower_line:
                        current_section = "treatment"
                        continue
                elif any(keyword in lower_line for keyword in ['prevention', 'long-term']):
                    current_section = "prevention"
                    continue
                elif 'fertilizer' in lower_line:
                    current_section = "fertilizer"
                    continue
                elif 'water' in lower_line:
                    current_section = "watering"
                    continue
                elif any(keyword in lower_line for keyword in ['general care', 'monitoring', 'maintenance']):
                    current_section = "care"
                    continue
                
                # Add content to current section (skip numbered/lettered list markers)
                if current_section and line_stripped:
                    # Remove list markers like "1.", "2.", "a.", "b.", "-", "•"
                    cleaned_line = line_stripped.lstrip('0123456789.-)•– ')
                    if cleaned_line and not cleaned_line.startswith('**'):  # Skip markdown headers
                        section_content[current_section].append(cleaned_line)
            
            # Compile sections into formatted strings
            if section_content["treatment"]:
                treatment = '\n'.join(section_content["treatment"])
            
            if section_content["prevention"]:
                prevention = '\n'.join(section_content["prevention"])
            
            if section_content["fertilizer"]:
                fertilizers = section_content["fertilizer"]
            
            if section_content["watering"]:
                watering = '\n'.join(section_content["watering"])
            
            if section_content["care"]:
                general_care = '\n'.join(section_content["care"])
                
        except Exception as e:
            logger.error(f"Error parsing AI response: {e}")
            # Use defaults if parsing fails
        
        return AIRecommendation(
            treatment=treatment,
            prevention=prevention,
            fertilizers=fertilizers if isinstance(fertilizers, list) else [fertilizers],
            watering_schedule=watering,
            general_care=general_care
        )
    
    def get_fallback_recommendations(self, disease: str, plant_type: str):
        disease_lower = disease.lower()
        
        if 'healthy' in disease_lower:
            return AIRecommendation(
                treatment="✓ No treatment required - Your plant shows no signs of disease. Continue monitoring for any changes in leaf color, texture, or growth patterns. Inspect weekly for early signs of stress or pest activity.",
                prevention="• Maintain current cultural practices and environmental conditions\n• Practice crop rotation if growing in rotation cycles\n• Keep planting area clean and remove plant debris regularly\n• Ensure adequate spacing between plants (12-18 inches depending on plant type)\n• Use disease-free seeds and certified planting materials\n• Sterilize pruning tools between plants with 70% alcohol or 10% bleach solution",
                fertilizers=[
                    "Balanced NPK 10-10-10 or 20-20-20 fertilizer",
                    "Apply every 2-3 weeks during growing season at 1-2 tablespoons per plant",
                    "Organic alternatives: Compost tea (diluted 1:10), fish emulsion (2-3 tablespoons per gallon)",
                    "Micronutrient supplement with iron, zinc, and manganese every 4-6 weeks"
                ],
                watering_schedule="• Water deeply 2-3 times per week, allowing top 1-2 inches of soil to dry between waterings\n• Early morning watering (6-9 AM) preferred to allow foliage to dry\n• Provide 1-1.5 inches of water per week including rainfall\n• Use drip irrigation or soaker hoses to minimize leaf wetness\n• Adjust frequency based on temperature and humidity",
                general_care="Daily: Check for pests, unusual spots, or wilting\nWeekly: Inspect undersides of leaves, check soil moisture, remove dead/yellowing leaves\nMonthly: Deep inspection of roots if container-grown, fertilize, check pH (6.0-7.0 optimal)\nMaintain 60-80% humidity and good air circulation. Mulch around base with 2-3 inches of organic material."
            )
        elif 'early blight' in disease_lower or 'early_blight' in disease_lower:
            return AIRecommendation(
                treatment="IMMEDIATE ACTION:\n• Remove and destroy all infected leaves immediately - do not compost\n• Apply copper-based fungicide (Bonide Copper Fungicide or similar) at 1-2 tablespoons per gallon, spray entire plant including undersides\n• Or use chlorothalonil fungicide (Daconil) following label directions\n• Repeat applications every 7-10 days for 3-4 weeks\n• Apply early morning when leaves will dry quickly\n• Organic option: Bacillus subtilis-based fungicide (Serenade) every 7 days",
                prevention="• Practice 3-4 year crop rotation - avoid planting tomatoes, potatoes, or peppers in same location\n• Remove plant debris at end of season and destroy (don't compost)\n• Space plants 24-36 inches apart for air circulation\n• Apply mulch (straw, wood chips) 3-4 inches deep around base to prevent soil splash\n• Stake or cage plants to keep foliage off ground\n• Water only at soil level, never overhead\n• Choose resistant varieties like 'Mountain Fresh', 'Plum Regal', or 'Iron Lady'",
                fertilizers=[
                    "Reduce nitrogen; use low-N formula like 5-10-10 NPK",
                    "Increase potassium with potassium sulfate (0-0-50) at 1 tablespoon per plant monthly",
                    "Add calcium through gypsum (calcium sulfate) 1-2 cups per plant at planting",
                    "Organic: Bone meal for calcium, kelp meal for micronutrients",
                    "Foliar spray of liquid seaweed every 2 weeks to boost plant immunity"
                ],
                watering_schedule="• Water at base only, never from above\n• Use drip irrigation or soaker hoses\n• Water deeply 1-2 times weekly rather than frequent shallow watering\n• Morning watering only (before 9 AM)\n• Provide 1-1.5 inches per week total\n• Reduce watering frequency if disease persists; allow soil to dry slightly between waterings",
                general_care="DAILY: Check for new spots, remove any infected leaves immediately\nWEEKLY: Apply fungicide preventively, prune lower leaves touching soil, check soil moisture\nBIMONTHLY: Side-dress with compost and potassium-rich fertilizer\nMaintain good garden sanitation. Disinfect tools after each use. Monitor temperature - disease spreads rapidly in warm (75-85°F), humid conditions. Consider shade cloth if temperatures exceed 90°F."
            )
        elif 'late blight' in disease_lower or 'late_blight' in disease_lower:
            return AIRecommendation(
                treatment="URGENT - HIGHLY CONTAGIOUS:\n• Remove and bag entire infected plants if heavily infected - destroy, don't compost\n• For early infection, remove all affected foliage plus 6 inches of healthy tissue\n• Apply Copper fungicide immediately at double strength (follow label for rates)\n• Or use Mancozeb fungicide every 5-7 days\n• Chlorothalonil (Daconil) also effective - alternate with copper to prevent resistance\n• Apply fungicides preventively to nearby healthy plants within 50 feet\n• Fungicides must be applied before rain as this disease spreads rapidly in wet conditions",
                prevention="• Most critical: Monitor weather for cool (60-70°F), wet conditions - disease can destroy crop in days\n• Start preventive fungicide sprays before symptoms appear during favorable conditions\n• Minimum 3-year rotation away from tomatoes, potatoes, peppers\n• Only use certified disease-free seed potatoes\n• Separate tomatoes from potatoes by at least 50-100 feet\n• Remove volunteer potato and tomato plants immediately\n• Destroy all crop residue at season end\n• Consider resistant varieties: 'Defiant', 'Mountain Magic', 'Iron Lady' for tomatoes",
                fertilizers=[
                    "Stop nitrogen fertilization immediately when disease present",
                    "Switch to 0-10-10 or similar low/no nitrogen formula",
                    "Potassium sulfate (Sul-Po-Mag) at 2 tablespoons per plant to strengthen cell walls",
                    "Calcium nitrate foliar spray (1 tablespoon per gallon) weekly for cell strength",
                    "Avoid high nitrogen which promotes susceptible tender growth",
                    "Organic: Wood ash for potassium (1 cup per plant), crushed eggshells for calcium"
                ],
                watering_schedule="• CRITICAL: Minimize leaf wetness - water only at soil level\n• Water early morning only (6-7 AM) so any splashed foliage dries quickly\n• Use drip irrigation exclusively if possible\n• Reduce watering frequency; allow soil to dry between waterings\n• Never water in evening\n• Cover plants with plastic during rain if feasible (maintain air circulation)\n• 1 inch per week maximum",
                general_care="DAILY: Inspect plants morning and evening during cool, wet weather\nIMMEDIATE: Remove any suspicious leaves/stems and bag them\nWEEKLY: Preventive fungicide during vulnerable periods (cool + wet)\nImprove air circulation: Prune lower branches, increase spacing\nStake plants off ground. Use row covers during extended wet periods. Check weather forecasts - be ready to spray before rain. This disease can spread miles on wind; coordinate with neighboring gardens. Late blight thrives 60-70°F with high humidity."
            )
        elif 'powdery mildew' in disease_lower or 'powdery_mildew' in disease_lower:
            return AIRecommendation(
                treatment="IMMEDIATE STEPS:\n• Remove heavily infected leaves and dispose (can compost these unlike blight)\n• Spray with potassium bicarbonate fungicide (GreenCure, Milstop) - 1 tablespoon per gallon, weekly\n• Or sulfur-based fungicide (dust or wettable powder) - do not apply when temps exceed 85°F\n• Neem oil (organic) at 2 tablespoons per gallon, spray every 7-14 days\n• Mix 1 tablespoon baking soda + 1/2 teaspoon dish soap per gallon water (home remedy) - spray 2x weekly\n• Spray both sides of leaves thoroughly, early morning or evening\n• Milk spray: Mix 1 part milk to 9 parts water, spray 2x weekly (proven effective)",
                prevention="• Improve air circulation: Prune dense growth, space plants 2-3 feet apart\n• Plant in full sun locations (6+ hours direct sun)\n• Avoid overhead watering completely\n• Apply preventive sulfur spray every 10-14 days during susceptible periods\n• Choose resistant varieties: 'Marketmore 76' cucumber, 'Carmen' bell pepper\n• Avoid excessive nitrogen fertilization which promotes susceptible lush growth\n• Remove and destroy affected plant debris at season end\n• Plant can survive and produce even with mild infection",
                fertilizers=[
                    "Balanced 10-10-10 NPK, avoid high nitrogen formulas",
                    "Increased potassium: Apply potassium sulfate 1-2 tablespoons per plant monthly",
                    "Silica supplement: Potassium silicate solution strengthens plant cell walls against infection",
                    "Reduce nitrogen if growth is too lush and dense",
                    "Organic: Compost 2-3 inches around base, kelp meal for micronutrients and plant immunity",
                    "Avoid foliar feeding which increases humidity on leaves"
                ],
                watering_schedule="• Water at soil level exclusively - drip irrigation or soaker hoses best\n• Early morning watering required (6-8 AM)\n• Deep watering 2x weekly preferable to frequent shallow watering\n• Allow foliage to dry completely before nightfall\n• Avoid creating humid conditions around plants\n• Don't water on overcast, humid days if soil is still moist\n• 1-1.5 inches per week including rainfall",
                general_care="DAILY: Monitor for white powdery spots, especially on upper leaf surfaces and young growth\nWEEKLY: Prune to increase air flow, apply preventive treatments, remove affected leaves promptly\n2-WEEKLY: Foliar spray with potassium bicarbonate or sulfur preventively\nIncrease spacing between plants if growing in close quarters. Powdery mildew thrives in warm days (70-80°F) and cool nights (50-60°F) with high humidity but doesn't require leaf wetness. Fan circulation helps in greenhouse settings. More common in shaded areas."
            )
        elif 'bacterial spot' in disease_lower or 'bacterial_spot' in disease_lower:
            return AIRecommendation(
                treatment="IMMEDIATE ACTION (Bacterial - Harder to Control):\n• Remove and destroy all infected leaves and fruits - bacteria spreads easily\n• Apply copper hydroxide spray (Kocide 3000) at label rate immediately\n• Or fixed copper spray (Bonide Copper Fungicide) every 5-7 days\n• Streptomycin antibiotic spray if available (professional use) - check local regulations\n• Must spray preventively as copper only protects; doesn't cure\n• Apply after rain and every 7-10 days during humid weather\n• Avoid touching plants when wet as this spreads bacteria\n• Severely infected plants should be removed entirely and destroyed",
                prevention="• Most Important: Use only certified disease-free seeds and transplants\n• Hot water seed treatment: Soak seeds in 122°F water for 25 minutes before planting\n• Practice strict 3-year crop rotation with non-host crops (no tomatoes, peppers, or brassicas)\n• Sterilize all tools, stakes, and cages before and after use (10% bleach solution)\n• Never work with plants when foliage is wet - wait until completely dry\n• Disinfect hands and tools between plants when transplanting\n• Remove all plant debris at season end and solarize soil if possible\n• Consider resistant varieties: 'Plum Dandy', 'Bella Rosa' tomatoes",
                fertilizers=[
                    "Moderate nitrogen: Use 10-10-10 or 12-12-12 NPK",
                    "Increase calcium: Gypsum (calcium sulfate) 2-3 cups per plant at planting improves cell wall strength",
                    "Calcium chloride foliar spray weekly (1 tablespoon per gallon) strengthens tissues",
                    "Avoid over-fertilization which creates succulent, susceptible growth",
                    "Organic: Compost tea with added calcium (crushed eggshells or lime), fish emulsion diluted 50%",
                    "Micronutrient spray with zinc and manganese monthly to boost immunity"
                ],
                watering_schedule="• CRITICAL: Never allow water to splash on foliage\n• Drip irrigation mandatory for bacterial disease control\n• Water early morning only (soil level)\n• Avoid all overhead watering, especially during bloom\n• Reduce humidity by improving air circulation\n• Water deeply 1-2x weekly; keep foliage as dry as possible\n• Don't water if rain is forecast within 24 hours\n• 1-1.5 inches per week total",
                general_care="CRITICAL PRACTICE: Never touch plants when wet (morning dew, after rain, or irrigation)\nDAILY: Scout for new lesions on leaves and fruits\nAfter handling infected plants: Wash hands with soap immediately\nWEEKLY: Preventive copper spray, especially before rain forecast\nDisinfect tools, gloves, stakes after each use. Remove lower leaves touching soil. Bacterial spot spreads rapidly in warm (75-86°F), humid, rainy conditions. Disease survives in seeds and plant debris. Most control comes from prevention rather than treatment."
            )
        elif 'septoria' in disease_lower or 'leaf spot' in disease_lower:
            return AIRecommendation(
                treatment="TREATMENT PROTOCOL:\n• Remove all affected lower leaves (disease starts at bottom of plant) - dispose in trash\n• Apply chlorothalonil (Daconil) fungicide according to label, every 7-10 days\n• Or copper fungicide (fixed copper) at labeled rates\n• Organic: Bacillus subtilis (Serenade) every 7 days\n• Spray preventively before rain if possible\n• Ensure thorough coverage of all leaf surfaces, especially undersides\n• Continue treatments until 3 weeks before harvest\n• Prune lower 6-12 inches of foliage to improve air circulation",
                prevention="• Heavy mulching essential: Apply 3-4 inches of straw, grass clippings, or wood chips to prevent soil splash (primary infection route)\n• Stake or cage plants to keep foliage 12+ inches off ground\n• Water only at soil level - never overhead\n• 3-year crop rotation minimum away from tomatoes and potatoes\n• Remove all tomato plant debris at season end - do not compost\n• Space plants 30-36 inches apart for maximum air circulation\n• Prune lower branches that touch or nearly touch the soil\n• Start preventive fungicide when plants are small if disease present in previous years",
                fertilizers=[
                    "Balanced nutrition: 10-10-10 or 12-12-12 NPK fertilizer",
                    "Apply 2 tablespoons per plant every 3-4 weeks during growing season",
                    "Calcium supplement: Add lime or gypsum at 1 cup per plant at planting",
                    "Side-dress with compost monthly for slow-release nutrients",
                    "Organic: Fish emulsion (1/4 cup per gallon) every 2-3 weeks",
                    "Foliar feed with seaweed extract for plant stress resistance",
                    "Reduce nitrogen slightly if foliage is overly dense"
                ],
                watering_schedule="• Drip irrigation or soaker hose only - absolutely no overhead watering\n• Water in early morning (6-8 AM) exclusively\n• Deep watering 1-2 times per week preferable to frequent light watering\n• Allow soil surface to dry between waterings\n• Provide 1-1.5 inches per week including rainfall\n• Reduce watering if disease is spreading rapidly\n• Ensure soil drains well - no standing water",
                general_care="DAILY: Check lowest leaves for small spots with dark borders and light centers\nWEEKLY: Remove affected lower leaves, apply mulch if needed, preventive fungicide spray\nMONTHLY: Prune lower foliage, side-dress with fertilizer and compost\nProgressive defoliation from bottom up is characteristic of Septoria. Disease requires 100% humidity and free moisture on leaves. Most active in temps 60-80°F. Prune suckers and maintain single or double stem for better air flow. Remove weeds around plants as they can harbor the fungus."
            )
        elif any(term in disease_lower for term in ['rust', 'common rust']):
            return AIRecommendation(
                treatment="IMMEDIATE TREATMENT:\n• Apply sulfur-based fungicide (wettable sulfur powder) at 2 tablespoons per gallon\n• Or chlorothalonil (Daconil) following label directions every 7-14 days\n• Propiconazole (systemic fungicide) for severe infections - follow label carefully\n• Organic: Neem oil at 2 tablespoons per gallon every 7-10 days\n• Remove heavily infected leaves and dispose (can be composted)\n• Apply fungicide to upper and lower leaf surfaces\n• Best applied early morning or evening, never in full sun on hot days\n• Usually doesn't require plant removal unless very severe",
                prevention="• Plant rust-resistant corn varieties: 'Jubilee Supersweet', 'Bodacious', 'Ambrosia'\n• Ensure adequate spacing: 8-12 inches between corn plants, 30-36 inches between rows\n• Apply preventive sulfur dust every 10-14 days during humid weather\n• Remove volunteer corn and related grasses (alternate hosts) around garden\n• Avoid working with plants when wet\n• Clean up all plant debris at end of season\n• Rotate planting area yearly if possible\n• Rust spores blow in on wind; can't fully prevent but can minimize damage",
                fertilizers=[
                    "Nitrogen-rich for corn: 30-0-0 (urea) or 21-0-0 (ammonium sulfate) side-dressed when knee-high",
                    "Apply 1/4 cup per plant when 6-8 inches tall and again when tasseling",
                    "Balanced 10-10-10 at planting time (2 tablespoons per planting spot)",
                    "Potassium for disease resistance: 0-0-50 (potassium sulfate) 1 tablespoon per plant monthly",
                    "Organic: Blood meal for nitrogen, greensand for potassium, compost at planting",
                    "Foliar feed with fish emulsion every 2 weeks for micronutrients"
                ],
                watering_schedule="• Corn needs consistent water: 1-1.5 inches per week\n• Water at soil level if possible to reduce leaf wetness\n• If overhead watering necessary, water early morning (6-8 AM) only\n• Deep watering 2-3 times weekly\n• Critical water periods: Silking and tasseling stages - never let plants wilt then\n• Drip irrigation ideal for rust prevention\n• Avoid evening watering which leaves foliage wet overnight",
                general_care="WEEKLY: Scout for raised, rust-colored pustules on leaves (both surfaces)\nBIWEEKLY: Apply preventive fungicide during warm (70-85°F), humid weather\nPustules release orange-brown spores that spread easily in wind and water. Disease doesn't typically kill plants but reduces yield and quality. Ensure good air circulation. Remove lower leaves if in contact with soil. Monitor daily during active infection. Spores can survive on crop residue. Most common mid to late season."
            )
        elif 'scab' in disease_lower or 'black rot' in disease_lower:
            return AIRecommendation(
                treatment="FUNGICIDE TREATMENT SCHEDULE:\n• Apply captan fungicide starting at pink bud stage, every 7-14 days through growing season\n• Or myclobutanil (Immunox) systemic fungicide - especially effective for scab\n• Sulfur spray acceptable but less effective (2 tablespoons per gallon weekly)\n• Critical spray times: Pink, bloom, petal fall, and 1st, 2nd, 3rd cover sprays (10-14 day intervals)\n• Remove and destroy mummified fruits, scabbed fruits, and infected leaves\n• Organic: Wettable sulfur, Bacillus subtilis, or copper - begin early season\n• Requires season-long prevention program for effective control",
                prevention="• Most Important: Choose resistant varieties - 'Liberty', 'Enterprise', 'Freedom', 'GoldRush' apples\n• Remove all fallen leaves, fruits, and mummified apples from ground in fall (primary infection source)\n• Prune trees to open up canopy: Remove crossing branches, water sprouts, and create good air circulation\n• Maintain tree health with proper watering and fertilization\n• Avoid overhead irrigation if possible\n• Mow or rake and remove leaves from beneath tree in fall\n• Consider 5% urea spray on fallen leaves in fall to speed decomposition\n• Application of lime-sulfur dormant spray before budbreak",
                fertilizers=[
                    "Apple trees: 10-10-10 NPK in early spring (1 cup per inch of trunk diameter)",
                    "Spread in circle from trunk to drip line, scratch into soil lightly",
                    "For bearing trees: 2-3 pounds of 10-10-10 per tree annually",
                    "Split application: Half in early spring, half after fruit set",
                    "Calcium supplement critical: Gypsum or lime 2-5 pounds per tree maintains fruit quality",
                    "Organic: Compost 2-3 inches deep around tree (keep 6 inches from trunk), aged manure",
                    "Foliar calcium spray during fruit development"
                ],
                watering_schedule="• Newly planted trees: Deep watering weekly, 15-20 gallons per tree\n• Established trees: 1-2 inches per week during growing season\n• Water deeply but infrequently - encourages deep roots\n• Drip irrigation or soaker hose in circle at drip line preferred\n• Water early morning if overhead sprinkler used\n• Most critical: During bloom, fruit development, and dry periods\n• Reduce watering in late summer to harden off wood for winter",
                general_care="SPRING: Apply dormant oil + lime-sulfur before bud break\nPINK BUD through PETAL FALL: Critical preventive fungicide window\nWEEKLY during growing season: Scout for olive-green to brown spots on leaves and dark, scabby lesions on fruit\nFALL: Remove all dropped leaves and fruits, rake clean, mow over debris\nWINTER: Prune for air circulation\nScab requires 9+ hours of continuous leaf wetness and temps 55-75°F. Most severe in wet springs. Prevent leaf wetness by improving air circulation through pruning. Monitor weather - spray before rain events. Sanitation of fallen leaves/fruits reduces 50-75% of inoculum."
            )
        else:
            # Generic comprehensive recommendations
            return AIRecommendation(
                treatment="GENERAL TREATMENT APPROACH:\n• Identify specific pathogen with extension service if possible for targeted treatment\n• Remove and destroy visibly infected plant parts (leaves, stems, fruits)\n• Apply broad-spectrum fungicide: Copper-based for fungal/bacterial, or chlorothalonil for fungal diseases\n• Follow product label for rates and timing (typically every 7-14 days)\n• Improve cultural conditions: Increase air circulation, reduce humidity, ensure proper spacing\n• Organic options: Neem oil, potassium bicarbonate, or Bacillus subtilis-based products\n• Spray early morning or evening, cover all plant surfaces thoroughly\n• Continue treatment until symptoms stop progressing plus 2-3 additional applications",
                prevention="• Practice crop rotation: Minimum 2-3 years between same crop families\n• Use disease-free seeds, certified transplants, and resistant varieties when available\n• Maintain proper plant spacing per variety requirements for air circulation\n• Mulch around base (2-4 inches) to prevent soil splash\n• Remove plant debris at season end - don't compost diseased material\n• Sterilize tools between plants (70% alcohol or 10% bleach)\n• Monitor plants regularly for early detection - much easier to control early\n• Avoid working with plants when wet\n• Improve drainage if soil stays waterlogged",
                fertilizers=[
                    "Balanced NPK 10-10-10 or 20-20-20 for general plant health",
                    "Apply according to plant type: Vegetables 1-2 tablespoons per plant every 3-4 weeks",
                    "Fruit trees: 1 cup per inch of trunk diameter annually",
                    "Increase potassium (potassium sulfate 0-0-50) for disease resistance, 1 tablespoon per plant monthly",
                    "Calcium supplement: Gypsum or lime 1-2 cups per plant, especially for fruiting plants",
                    "Organic alternatives: Compost (2-3 inches around base), fish emulsion (1/4 cup per gallon bi-weekly), kelp meal for micronutrients",
                    "Avoid excessive nitrogen which creates tender, disease-susceptible growth"
                ],
                watering_schedule="• Water at soil level exclusively - drip irrigation or soaker hoses ideal\n• Early morning watering only (6-9 AM) allows foliage to dry during day\n• Deep, infrequent watering (2-3x weekly) better than frequent shallow watering\n• Provide 1-1.5 inches per week total including rainfall\n• Adjust for plant type: Leafy greens need more frequent watering, mature fruit trees less\n• Allow soil surface to dry between waterings to reduce disease pressure\n• Never water in evening - promotes disease development\n• Ensure good drainage; standing water encourages root diseases",
                general_care="DAILY MONITORING: Check for new symptoms, unusual spots, wilting, or pest activity\nWEEKLY TASKS:\n• Scout all plants thoroughly including undersides of leaves\n• Remove any diseased or dead plant material immediately\n• Check soil moisture 2-3 inches deep\n• Apply preventive treatments during favorable disease conditions\n\nBIWEEKLY/MONTHLY:\n• Fertilize according to plant needs\n• Prune for air circulation (remove dense growth, lower branches touching soil)\n• Apply mulch as needed\n• Check and adjust support structures (stakes, cages)\n\nENVIRONMENTAL: Most diseases favor specific conditions - monitor temperature and humidity. Keep 50-70% humidity, provide air circulation, ensure 6+ hours sunlight. Document symptoms and conditions for better future management."
            )

# Initialize API
try:
    predictor = PlantDiseaseAPI()
    logger.info("Plant Disease API ready")
except Exception as e:
    logger.error(f"Failed to initialize API: {e}")
    predictor = None

@app.get("/")
async def root():
    return {"message": "Plant Disease Classification API", "status": "healthy"}

@app.post("/predict", response_model=PredictionResponse)
async def predict_disease(image: UploadFile = File(...)):
    if predictor is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    start_time = time.time()
    
    try:
        if not image.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="File must be an image")
        
        image_data = await image.read()
        pil_image = Image.open(io.BytesIO(image_data))
        
        predictions = await predictor.predict(pil_image)
        processing_time = (time.time() - start_time) * 1000  # Convert to milliseconds
        
        model_info = ModelInfo(
            classes=len(predictor.class_names),
            input_size=f"{predictor.img_width}x{predictor.img_height}"
        )
        
        return PredictionResponse(
            success=True,
            predictions=predictions,
            model_info=model_info,
            processing_time=round(processing_time, 2)
        )
        
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/get-recommendations", response_model=RecommendationResponse)
async def get_recommendations(request: RecommendationRequest):
    if predictor is None:
        raise HTTPException(status_code=500, detail="Model not loaded")
    
    try:
        recommendation = await predictor.get_recommendations(
            disease=request.disease,
            confidence=request.confidence,
            plant_type=request.plant_type
        )
        
        confidence_level = "high" if request.confidence >= 80 else "medium" if request.confidence >= 60 else "low"
        
        return RecommendationResponse(
            success=True,
            recommendation=recommendation,
            confidence_level=confidence_level
        )
        
    except Exception as e:
        logger.error(f"Recommendation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    return {
        'status': 'healthy',
        'model_loaded': predictor is not None,
        'ai_available': predictor.llm is not None if predictor else False
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)