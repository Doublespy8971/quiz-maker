import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { File } from 'expo-file-system';
import { normalizeCourseCode, normalizeTagsList } from '../utils/tags';

async function readStoredItem(key) {
    if (Platform.OS === 'web') {
        try {
            return typeof window !== 'undefined' && window.localStorage
                ? window.localStorage.getItem(key)
                : null;
        } catch {
            return null;
        }
    }
    return SecureStore.getItemAsync(key);
}

async function writeStoredItem(key, value) {
    if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.setItem(key, value);
        }
        return;
    }
    await SecureStore.setItemAsync(key, value);
}

async function deleteStoredItem(key) {
    if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.removeItem(key);
        }
        return;
    }
    await SecureStore.deleteItemAsync(key);
}

async function readAttachmentText(item) {
    if (Platform.OS === 'web') {
        if (item.file && typeof item.file.text === 'function') {
            return item.file.text();
        }
        const res = await fetch(item.uri);
        return res.text();
    }
    const file = new File(item.uri);
    return file.text();
}

async function readAttachmentBase64(item) {
    if (Platform.OS === 'web') {
        const blob = item.file || (await (await fetch(item.uri)).blob());
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = typeof reader.result === 'string' ? reader.result : '';
                const commaIdx = result.indexOf(',');
                resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
            };
            reader.onerror = () => reject(new Error(`Could not read "${item.name}".`));
            reader.readAsDataURL(blob);
        });
    }
    const file = new File(item.uri);
    return file.base64();
}

const AI_KEY_STORAGE = 'quiz_maker_ai_api_key';
const AI_PROVIDER_STORAGE = 'quiz_maker_ai_provider';

export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_ATTACHMENTS = 3;
const MAX_TEXT_CHARS = 30000;

export const AI_PROVIDERS = [
    { id: 'gemini', label: 'Google Gemini' },
    { id: 'openai', label: 'OpenAI' },
];

const QUIZ_RESPONSE_SCHEMA = {
    type: 'OBJECT',
    properties: {
        title: { type: 'STRING' },
        description: { type: 'STRING' },
        tags: {
            type: 'ARRAY',
            items: { type: 'STRING' },
        },
        questions: {
            type: 'ARRAY',
            items: {
                type: 'OBJECT',
                properties: {
                    prompt: { type: 'STRING' },
                    options: {
                        type: 'ARRAY',
                        items: { type: 'STRING' },
                    },
                    correctIndex: { type: 'INTEGER' },
                },
                required: ['prompt', 'options', 'correctIndex'],
            },
        },
    },
    required: ['title', 'description', 'tags', 'questions'],
};

const SINGLE_QUESTION_SCHEMA = {
    type: 'OBJECT',
    properties: {
        prompt: { type: 'STRING' },
        options: {
            type: 'ARRAY',
            items: { type: 'STRING' },
        },
        correctIndex: { type: 'INTEGER' },
    },
    required: ['prompt', 'options', 'correctIndex'],
};

export async function getAiConfig() {
    const [apiKey, provider] = await Promise.all([
        readStoredItem(AI_KEY_STORAGE),
        readStoredItem(AI_PROVIDER_STORAGE),
    ]);

    return {
        apiKey: apiKey || '',
        provider: provider === 'openai' ? 'openai' : 'gemini',
    };
}

export async function saveAiConfig({ apiKey, provider = 'gemini' }) {
    const trimmed = (apiKey || '').trim();
    const safeProvider = provider === 'openai' ? 'openai' : 'gemini';

    await writeStoredItem(AI_PROVIDER_STORAGE, safeProvider);
    if (trimmed) {
        await writeStoredItem(AI_KEY_STORAGE, trimmed);
    } else {
        await deleteStoredItem(AI_KEY_STORAGE);
    }
}

export async function clearAiKey() {
    await deleteStoredItem(AI_KEY_STORAGE);
}

function inferAttachmentKind(attachment) {
    const mime = (attachment.mimeType || '').toLowerCase();
    const name = (attachment.name || '').toLowerCase();

    if (mime.startsWith('image/') || /\.(jpg|jpeg|png|webp)$/.test(name)) {
        return 'image';
    }
    if (mime === 'application/pdf' || name.endsWith('.pdf')) {
        return 'pdf';
    }
    if (
        mime.startsWith('text/') ||
        name.endsWith('.txt') ||
        name.endsWith('.md')
    ) {
        return 'text';
    }
    return 'unsupported';
}

async function prepareAttachments(attachments = []) {
    const binaryParts = [];
    const extractedTextBlocks = [];

    for (const item of attachments) {
        const kind = inferAttachmentKind(item);
        if (kind === 'unsupported') {
            throw new Error(
                `Unsupported file "${item.name}". Use JPG, PNG, PDF, TXT, or MD files.`
            );
        }

        if (item.size && item.size > MAX_ATTACHMENT_BYTES) {
            throw new Error(
                `"${item.name}" is larger than 5 MB. Use a smaller file.`
            );
        }

        if (kind === 'text') {
            const rawText = await readAttachmentText(item);
            const trimmed = rawText.trim().slice(0, MAX_TEXT_CHARS);
            if (trimmed) {
                extractedTextBlocks.push(
                    `--- Study Material (${item.name}) ---\n${trimmed}`
                );
            }
            continue;
        }

        let base64Data = item.base64 || '';
        if (!base64Data) {
            base64Data = await readAttachmentBase64(item);
        }

        const estimatedBytes = Math.ceil((base64Data.length * 3) / 4);
        if (estimatedBytes > MAX_ATTACHMENT_BYTES) {
            throw new Error(
                `"${item.name}" is larger than 5 MB after encoding. Pick a smaller file.`
            );
        }

        const mimeType =
            kind === 'pdf'
                ? 'application/pdf'
                : item.mimeType || 'image/jpeg';

        binaryParts.push({
            kind,
            name: item.name || (kind === 'pdf' ? 'notes.pdf' : 'image.jpg'),
            mimeType,
            base64: base64Data,
        });
    }

    return { binaryParts, extractedTextBlocks };
}

function buildQuizPrompt({
    topic,
    major,
    courseCode,
    difficulty,
    questionCount,
    hasAttachments,
    extractedTextBlocks = [],
}) {
    const lines = [
        hasAttachments
            ? 'Create a multiple-choice quiz based primarily on the attached study material (images, PDF, or notes).'
            : `Create a multiple-choice quiz about: "${topic}".`,
        hasAttachments && topic
            ? `Specific focus / instructions from user: "${topic}".`
            : '',
        major ? `Academic Major: ${major}.` : '',
        courseCode ? `Course Code: ${courseCode}.` : '',
        `Difficulty: ${difficulty}.`,
        `Exact number of questions: ${questionCount}.`,
        '',
        'Return ONLY valid JSON with no markdown fences and no extra commentary, using this exact schema:',
        '{',
        '  "title": "Short clear quiz title (max 80 chars)",',
        '  "description": "1-2 sentence summary of what this quiz covers",',
        '  "tags": ["lowercase tag 1", "lowercase tag 2", "lowercase tag 3"],',
        '  "questions": [',
        '    {',
        '      "prompt": "Clear question text",',
        '      "options": ["Option A", "Option B", "Option C", "Option D"],',
        '      "correctIndex": 0',
        '    }',
        '  ]',
        '}',
        '',
        'Rules:',
        '- Exactly 4 options per question.',
        '- correctIndex must be an integer from 0 to 3.',
        '- At most 5 lowercase tags.',
        '- Keep questions factually accurate, self-contained, and concise.',
    ];

    if (extractedTextBlocks.length > 0) {
        lines.push('', ...extractedTextBlocks);
    }

    return lines.filter(Boolean).join('\n');
}

function extractJsonObject(rawText) {
    const cleaned = (rawText || '')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) {
        throw new Error('The AI response did not contain valid JSON.');
    }

    return JSON.parse(cleaned.slice(start, end + 1));
}

function sanitizeSingleQuestion(rawQuestion, fallbackId) {
    const prompt = String(rawQuestion?.prompt || '').trim();
    const options = Array.isArray(rawQuestion?.options)
        ? rawQuestion.options
            .map((opt) => String(opt || '').trim())
            .filter(Boolean)
            .slice(0, 4)
        : [];

    if (!prompt || options.length < 2) return null;

    let correctIndex = Number(rawQuestion?.correctIndex);
    if (
        !Number.isInteger(correctIndex) ||
        correctIndex < 0 ||
        correctIndex >= options.length
    ) {
        correctIndex = 0;
    }

    return {
        id: fallbackId || `ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        prompt,
        options,
        correctIndex,
    };
}

function sanitizeGeneratedDraft(parsed, fallbackMeta) {
    const rawQuestions = Array.isArray(parsed?.questions) ? parsed.questions : [];

    const questions = rawQuestions
        .slice(0, 15)
        .map((q, index) => sanitizeSingleQuestion(q, `ai_${Date.now()}_${index}`))
        .filter(Boolean);

    if (questions.length === 0) {
        throw new Error(
            'No valid questions were generated. Try a clearer image, smaller PDF, or more specific topic.'
        );
    }

    const rawTags = Array.isArray(parsed?.tags) ? parsed.tags : [];
    const combinedTags = fallbackMeta.major
        ? [fallbackMeta.major, ...rawTags]
        : rawTags;

    const fallbackTitle = fallbackMeta.topic
        ? `${fallbackMeta.topic} Quiz`
        : 'Study Material Quiz';

    return {
        title: String(parsed?.title || fallbackTitle).trim().slice(0, 100),
        description: String(parsed?.description || '').trim(),
        major: (fallbackMeta.major || 'Computer Science').trim(),
        courseCode: normalizeCourseCode(fallbackMeta.courseCode || ''),
        tags: normalizeTagsList(combinedTags, 5),
        questions,
        isAiAssisted: true,
    };
}

async function callGemini(apiKey, prompt, binaryParts = [], responseSchema = null) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
        apiKey
    )}`;

    const parts = [{ text: prompt }];
    for (const file of binaryParts) {
        parts.push({
            inlineData: {
                mimeType: file.mimeType,
                data: file.base64,
            },
        });
    }

    const generationConfig = {
        responseMimeType: 'application/json',
    };
    if (responseSchema) {
        generationConfig.responseSchema = responseSchema;
    }

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts }],
            generationConfig,
        }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const msg =
            data?.error?.message || `Gemini API request failed (${response.status}).`;
        throw new Error(msg);
    }

    const responseParts = data?.candidates?.[0]?.content?.parts || [];
    const textPart = responseParts.find((part) => !part.thought && part.text);
    const text = textPart?.text;

    if (!text) {
        throw new Error('Gemini returned an empty response.');
    }
    return text;
}

async function callOpenAI(apiKey, prompt, binaryParts = []) {
    const userContent = [{ type: 'text', text: prompt }];

    for (const file of binaryParts) {
        if (file.kind === 'image') {
            userContent.push({
                type: 'image_url',
                image_url: {
                    url: `data:${file.mimeType};base64,${file.base64}`,
                },
            });
        } else if (file.kind === 'pdf') {
            userContent.push({
                type: 'file',
                file: {
                    filename: file.name,
                    file_data: `data:application/pdf;base64,${file.base64}`,
                },
            });
        }
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: 'gpt-4o-mini',
            temperature: 0.4,
            response_format: { type: 'json_object' },
            messages: [
                {
                    role: 'system',
                    content:
                        'You are a university teaching assistant that outputs strictly valid JSON multiple-choice quizzes.',
                },
                { role: 'user', content: userContent },
            ],
        }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const msg =
            data?.error?.message || `OpenAI API request failed (${response.status}).`;
        throw new Error(msg);
    }

    const text = data?.choices?.[0]?.message?.content;
    if (!text) {
        throw new Error('OpenAI returned an empty response.');
    }
    return text;
}

export async function generateQuizDraft({
    topic = '',
    major = '',
    courseCode = '',
    difficulty = 'Medium',
    questionCount = 10,
    attachments = [],
}) {
    const { apiKey, provider } = await getAiConfig();

    if (!apiKey) {
        throw new Error(
            'No AI API key saved on this device. Add your key in Settings (or above) first.'
        );
    }

    const { binaryParts, extractedTextBlocks } =
        await prepareAttachments(attachments);

    const cappedCount = Math.max(1, Math.min(15, Number(questionCount) || 10));
    const prompt = buildQuizPrompt({
        topic: topic.trim(),
        major: major.trim(),
        courseCode: courseCode.trim(),
        difficulty,
        questionCount: cappedCount,
        hasAttachments: attachments.length > 0,
        extractedTextBlocks,
    });

    const rawText =
        provider === 'openai'
            ? await callOpenAI(apiKey, prompt, binaryParts)
            : await callGemini(apiKey, prompt, binaryParts, QUIZ_RESPONSE_SCHEMA);

    const parsed = extractJsonObject(rawText);
    return sanitizeGeneratedDraft(parsed, { topic, major, courseCode });
}

export async function regenerateSingleQuestion({
    quizTitle = '',
    major = '',
    courseCode = '',
    currentQuestion,
    existingPrompts = [],
}) {
    const { apiKey, provider } = await getAiConfig();

    if (!apiKey) {
        throw new Error(
            'No AI API key saved on this device. Add your key in Profile → Settings first.'
        );
    }

    const avoidList = existingPrompts
        .filter(Boolean)
        .slice(0, 15)
        .map((p, i) => `${i + 1}. ${p}`)
        .join('\n');

    const prompt = [
        'Generate 1 fresh replacement multiple-choice question for a university quiz.',
        quizTitle ? `Quiz Title: ${quizTitle}` : '',
        major ? `Major: ${major}` : '',
        courseCode ? `Course Code: ${courseCode}` : '',
        currentQuestion?.prompt
            ? `Replace this weak/unwanted question: "${currentQuestion.prompt}"`
            : '',
        avoidList
            ? `Do NOT duplicate any of these existing questions:\n${avoidList}`
            : '',
        '',
        'Return ONLY valid JSON matching:',
        '{ "prompt": "Clear question text", "options": ["A", "B", "C", "D"], "correctIndex": 0 }',
        'Rules: Exactly 4 concise options, correctIndex integer 0-3, factually accurate.',
    ]
        .filter(Boolean)
        .join('\n');

    const rawText =
        provider === 'openai'
            ? await callOpenAI(apiKey, prompt)
            : await callGemini(apiKey, prompt, [], SINGLE_QUESTION_SCHEMA);

    const parsed = extractJsonObject(rawText);
    const clean = sanitizeSingleQuestion(parsed, currentQuestion?.id);

    if (!clean) {
        throw new Error('Could not generate a valid replacement question.');
    }

    return clean;
}