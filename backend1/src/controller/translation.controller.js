import axios from 'axios';
import fs from 'fs/promises';
import { existsSync } from 'fs'; // Using sync for simple existence check
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const translateContent = async (req, res) => {
    const { lang } = req.params;

    const AZURE_KEY = process.env.AZURE_TRANSLATOR_KEY;
    const AZURE_REGION = process.env.AZURE_TRANSLATOR_REGION;
    const AZURE_ENDPOINT = 'https://api.cognitive.microsofttranslator.com/';

    // 1. Define Paths
    // Path to the source English file
    const englishFilePath = path.join(__dirname, '..', '..', '..', 'frontend', 'src', 'locales', 'en', 'translation.json');
    // Path to the target language folder and file
    const targetDir = path.join(__dirname, '..', '..', '..', 'frontend', 'src', 'locales', lang);
    const targetFilePath = path.join(targetDir, 'translation.json');

    try {
        // 2. CHECK CACHE: If the translated file already exists, return it immediately
        if (existsSync(targetFilePath)) {
            const cachedData = await fs.readFile(targetFilePath, 'utf8');
            console.log(`Serving cached translations for: ${lang}`);
            return res.status(200).json(JSON.parse(cachedData));
        }

        // 3. VALIDATE CREDENTIALS: Only check if we actually need to translate
        if (!AZURE_KEY || !AZURE_REGION) {
            return res.status(500).json({ message: "Translator API credentials not configured." });
        }

        // 4. READ ENGLISH CONTENT
        const baseTranslation = await fs.readFile(englishFilePath, 'utf8');
        const englishJson = JSON.parse(baseTranslation);

        const keys = Object.keys(englishJson);
        const values = Object.values(englishJson);
        const textToTranslate = values.map(value => ({ Text: value }));

        console.log(`Translating via Azure to: ${lang}...`);

        // 5. CALL AZURE API
        const response = await axios({
            baseURL: AZURE_ENDPOINT,
            url: '/translate',
            method: 'post',
            headers: {
                'Ocp-Apim-Subscription-Key': AZURE_KEY,
                'Ocp-Apim-Subscription-Region': AZURE_REGION,
                'Content-type': 'application/json',
            },
            params: {
                'api-version': '3.0',
                'from': 'en',
                'to': lang,
            },
            data: textToTranslate,
            responseType: 'json'
        });

        // 6. REBUILD JSON
        const translatedJson = {};
        response.data.forEach((translation, index) => {
            const originalKey = keys[index];
            translatedJson[originalKey] = translation.translations[0].text;
        });

        // 7. STORE LOCALLY: Ensure directory exists and write the file
        await fs.mkdir(targetDir, { recursive: true });
        await fs.writeFile(targetFilePath, JSON.stringify(translatedJson, null, 2), 'utf8');
        
        console.log(`New translation saved for: ${lang}`);

        // 8. SEND RESPONSE
        res.status(200).json(translatedJson);

    } catch (error) {
        console.error("Translation Error:", error.response ? error.response.data : error.message);
        res.status(500).json({ message: "Failed to translate or save content." });
    }
};