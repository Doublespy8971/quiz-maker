import React, { useCallback, useState } from 'react';
import {
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useTheme } from '../../context/ThemeContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import TagChip from '../../components/TagChip';
import {
    AI_PROVIDERS,
    MAX_ATTACHMENT_BYTES,
    MAX_IMAGE_ATTACHMENTS,
    generateQuizDraft,
    getAiConfig,
    saveAiConfig,
} from '../../services/aiService';
import { PRESET_MAJORS } from '../../utils/constants';
import { validateAiPromptForm } from '../../utils/validators';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const QUESTION_COUNTS = [5, 10, 12, 15];

function formatFileSize(bytes) {
    if (!bytes) return '';
    if (bytes < 1024 * 1024) {
        return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AiGeneratorScreen({ navigation }) {
    const { theme } = useTheme();

    const [hasKey, setHasKey] = useState(false);
    const [provider, setProvider] = useState('gemini');
    const [quickKeyInput, setQuickKeyInput] = useState('');
    const [savingKey, setSavingKey] = useState(false);

    const [topic, setTopic] = useState('');
    const [major, setMajor] = useState('Computer Science');
    const [courseCode, setCourseCode] = useState('');
    const [difficulty, setDifficulty] = useState('Medium');
    const [questionCount, setQuestionCount] = useState(10);
    const [attachments, setAttachments] = useState([]);

    const [fieldErrors, setFieldErrors] = useState({});
    const [errorMessage, setErrorMessage] = useState('');
    const [generating, setGenerating] = useState(false);

    useFocusEffect(
        useCallback(() => {
            let active = true;
            async function loadConfig() {
                const config = await getAiConfig();
                if (active) {
                    setHasKey(Boolean(config.apiKey));
                    setProvider(config.provider);
                }
            }
            loadConfig();
            return () => {
                active = false;
            };
        }, [])
    );

    async function handleSaveQuickKey() {
        if (!quickKeyInput.trim()) return;
        setSavingKey(true);
        setErrorMessage('');
        try {
            await saveAiConfig({ apiKey: quickKeyInput.trim(), provider });
            setHasKey(true);
            setQuickKeyInput('');
        } catch (error) {
            setErrorMessage(error.message || 'Could not save API key.');
        } finally {
            setSavingKey(false);
        }
    }

    function addImageAsset(asset) {
        const hasDoc = attachments.some((item) => item.type === 'document');
        const currentImages = attachments.filter((item) => item.type === 'image');

        if (hasDoc) {
            Alert.alert(
                'Remove Document First',
                'Attach either 1 PDF/text file or up to 3 images per request.'
            );
            return;
        }

        if (currentImages.length >= MAX_IMAGE_ATTACHMENTS) {
            Alert.alert(
                'Limit Reached',
                `You can attach at most ${MAX_IMAGE_ATTACHMENTS} images per generation.`
            );
            return;
        }

        if (asset.fileSize && asset.fileSize > MAX_ATTACHMENT_BYTES) {
            Alert.alert('File Too Large', 'Each image must be under 5 MB.');
            return;
        }

        const nextItem = {
            id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            type: 'image',
            uri: asset.uri,
            name: asset.fileName || `photo_${currentImages.length + 1}.jpg`,
            mimeType: asset.mimeType || 'image/jpeg',
            size: asset.fileSize || 0,
            base64: asset.base64 || '',
        };

        setAttachments((prev) => [...prev, nextItem]);
        if (fieldErrors.topic) {
            setFieldErrors((prev) => ({ ...prev, topic: null }));
        }
    }

    async function handleTakePhoto() {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
            Alert.alert(
                'Camera Permission Needed',
                'Allow camera access in your phone settings to photograph study notes.'
            );
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            quality: 0.7,
            base64: true,
        });

        if (!result.canceled && result.assets?.[0]) {
            addImageAsset(result.assets[0]);
        }
    }

    async function handlePickImage() {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert(
                'Photo Library Permission Needed',
                'Allow photo access to select screenshots or notes.'
            );
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.7,
            base64: true,
        });

        if (!result.canceled && result.assets?.[0]) {
            addImageAsset(result.assets[0]);
        }
    }

    async function handlePickDocument() {
        const result = await DocumentPicker.getDocumentAsync({
            type: ['application/pdf', 'text/plain', 'text/markdown'],
            copyToCacheDirectory: true,
            multiple: false,
        });

        if (result.canceled || !result.assets?.[0]) return;

        const file = result.assets[0];
        if (file.size && file.size > MAX_ATTACHMENT_BYTES) {
            Alert.alert(
                'File Too Large',
                'Keep PDF and text uploads under 5 MB so Expo Go stays fast.'
            );
            return;
        }

        const nextDoc = {
            id: `doc_${Date.now()}`,
            type: 'document',
            uri: file.uri,
            name: file.name || 'study-material.pdf',
            mimeType: file.mimeType || 'application/pdf',
            size: file.size || 0,
        };

        setAttachments([nextDoc]);
        if (fieldErrors.topic) {
            setFieldErrors((prev) => ({ ...prev, topic: null }));
        }
    }

    function handleRemoveAttachment(id) {
        setAttachments((prev) => prev.filter((item) => item.id !== id));
    }

    async function handleGenerate() {
        setErrorMessage('');
        const { isValid, errors } = validateAiPromptForm({
            topic,
            questionCount,
            hasAttachments: attachments.length > 0,
        });
        setFieldErrors(errors);
        if (!isValid) return;

        setGenerating(true);
        try {
            const draft = await generateQuizDraft({
                topic,
                major,
                courseCode,
                difficulty,
                questionCount,
                attachments,
            });

            navigation.navigate('QuizEditor', {
                mode: 'aiDraft',
                draft,
                sessionKey: String(Date.now()),
            });
        } catch (error) {
            setErrorMessage(error.message || 'Failed to generate quiz draft.');
        } finally {
            setGenerating(false);
        }
    }

    const hasAttachments = attachments.length > 0;

    return (
        <KeyboardAvoidingView
            style={[styles.flex, { backgroundColor: theme.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
            >
                {!hasKey ? (
                    <Card style={styles.card}>
                        <Text style={[styles.sectionTitle, { color: theme.text }]}>
                            Bring Your Own AI Key (BYOK)
                        </Text>
                        <Text style={[styles.hint, { color: theme.textMuted }]}>
                            Your key is stored securely on this device with Expo SecureStore
                            and never uploaded to Firebase.
                        </Text>

                        <View style={styles.chipsRow}>
                            {AI_PROVIDERS.map((item) => (
                                <TagChip
                                    key={item.id}
                                    label={item.label}
                                    selected={provider === item.id}
                                    onPress={() => setProvider(item.id)}
                                />
                            ))}
                        </View>

                        <Input
                            label={`${provider === 'openai' ? 'OpenAI' : 'Gemini'} API Key`}
                            value={quickKeyInput}
                            onChangeText={setQuickKeyInput}
                            placeholder={provider === 'openai' ? 'sk-...' : 'AIza...'}
                            secureTextEntry
                            autoCapitalize="none"
                            autoCorrect={false}
                        />

                        <Button
                            title="Save Key Securely"
                            onPress={handleSaveQuickKey}
                            loading={savingKey}
                            disabled={!quickKeyInput.trim()}
                        />
                    </Card>
                ) : (
                    <Card style={styles.keyStatusCard}>
                        <Text style={[styles.keyStatusText, { color: theme.success }]}>
                            ✓ {provider === 'openai' ? 'OpenAI' : 'Google Gemini'} key ready
                            on device
                        </Text>
                        <Text style={[styles.hint, { color: theme.textMuted }]}>
                            Manage or remove your key anytime in Profile → Settings.
                        </Text>
                    </Card>
                )}

                <Card style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>
                        Study Material (Optional)
                    </Text>
                    <Text style={[styles.hint, { color: theme.textMuted }]}>
                        Attach up to 3 photos of notes/slides, or 1 PDF / TXT / MD file (max
                        5 MB). Files stay temporary and are never stored in Firebase.
                    </Text>

                    <View style={styles.pickerRow}>
                        <TouchableOpacity
                            disabled={generating}
                            onPress={handleTakePhoto}
                            style={[
                                styles.pickerBtn,
                                {
                                    backgroundColor: theme.background,
                                    borderColor: theme.border,
                                },
                            ]}
                        >
                            <Ionicons name="camera-outline" size={20} color={theme.accent} />
                            <Text style={[styles.pickerText, { color: theme.text }]}>
                                Camera
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            disabled={generating}
                            onPress={handlePickImage}
                            style={[
                                styles.pickerBtn,
                                {
                                    backgroundColor: theme.background,
                                    borderColor: theme.border,
                                },
                            ]}
                        >
                            <Ionicons name="images-outline" size={20} color={theme.accent} />
                            <Text style={[styles.pickerText, { color: theme.text }]}>
                                Gallery
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            disabled={generating}
                            onPress={handlePickDocument}
                            style={[
                                styles.pickerBtn,
                                {
                                    backgroundColor: theme.background,
                                    borderColor: theme.border,
                                },
                            ]}
                        >
                            <Ionicons
                                name="document-text-outline"
                                size={20}
                                color={theme.accent}
                            />
                            <Text style={[styles.pickerText, { color: theme.text }]}>
                                PDF / TXT
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {hasAttachments ? (
                        <View style={styles.attachmentsList}>
                            {attachments.map((item) => (
                                <View
                                    key={item.id}
                                    style={[
                                        styles.attachmentRow,
                                        {
                                            backgroundColor: theme.background,
                                            borderColor: theme.border,
                                        },
                                    ]}
                                >
                                    {item.type === 'image' ? (
                                        <Image
                                            source={{ uri: item.uri }}
                                            style={styles.thumb}
                                        />
                                    ) : (
                                        <View
                                            style={[
                                                styles.docIcon,
                                                { backgroundColor: theme.surface },
                                            ]}
                                        >
                                            <Ionicons
                                                name="document-text"
                                                size={20}
                                                color={theme.accent}
                                            />
                                        </View>
                                    )}

                                    <View style={styles.attachmentMeta}>
                                        <Text
                                            style={[styles.attachmentName, { color: theme.text }]}
                                            numberOfLines={1}
                                        >
                                            {item.name}
                                        </Text>
                                        {item.size ? (
                                            <Text style={{ color: theme.textMuted, fontSize: 11 }}>
                                                {formatFileSize(item.size)}
                                            </Text>
                                        ) : null}
                                    </View>

                                    <TouchableOpacity
                                        disabled={generating}
                                        onPress={() => handleRemoveAttachment(item.id)}
                                        style={styles.removeAttachBtn}
                                        accessibilityLabel={`Remove ${item.name}`}
                                    >
                                        <Ionicons
                                            name="close-circle"
                                            size={22}
                                            color={theme.danger}
                                        />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>
                    ) : null}
                </Card>

                <Card style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>
                        Draft Settings
                    </Text>

                    {errorMessage ? (
                        <View
                            style={[
                                styles.banner,
                                { borderColor: theme.danger, backgroundColor: theme.background },
                            ]}
                        >
                            <Text style={[styles.bannerText, { color: theme.danger }]}>
                                {errorMessage}
                            </Text>
                        </View>
                    ) : null}

                    <Input
                        label={
                            hasAttachments
                                ? 'Focus Instructions (optional)'
                                : 'Topic or Study Notes *'
                        }
                        value={topic}
                        onChangeText={(text) => {
                            setTopic(text);
                            if (fieldErrors.topic) {
                                setFieldErrors((prev) => ({ ...prev, topic: null }));
                            }
                        }}
                        placeholder={
                            hasAttachments
                                ? 'e.g. Focus only on pages 2–5 or bold definitions'
                                : 'e.g. React Native Hooks, AsyncStorage, and Stack Navigation'
                        }
                        multiline
                        numberOfLines={3}
                        inputStyle={styles.multilineInput}
                        error={fieldErrors.topic}
                        editable={!generating}
                    />

                    <View style={styles.fieldGroup}>
                        <Text style={[styles.label, { color: theme.text }]}>Major</Text>
                        <View style={styles.chipsRow}>
                            {PRESET_MAJORS.map((item) => (
                                <TagChip
                                    key={item}
                                    label={item}
                                    compact
                                    selected={major === item}
                                    onPress={() => setMajor(item)}
                                />
                            ))}
                        </View>
                        <Input
                            value={major}
                            onChangeText={setMajor}
                            placeholder="e.g. Computer Science"
                            editable={!generating}
                        />
                    </View>

                    <Input
                        label="Course Code (optional)"
                        value={courseCode}
                        onChangeText={setCourseCode}
                        placeholder="e.g. CSC303"
                        autoCapitalize="characters"
                        autoCorrect={false}
                        editable={!generating}
                    />

                    <View style={styles.fieldGroup}>
                        <Text style={[styles.label, { color: theme.text }]}>Difficulty</Text>
                        <View style={styles.chipsRow}>
                            {DIFFICULTIES.map((level) => (
                                <TagChip
                                    key={level}
                                    label={level}
                                    selected={difficulty === level}
                                    onPress={() => setDifficulty(level)}
                                />
                            ))}
                        </View>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={[styles.label, { color: theme.text }]}>
                            Question Count (Max 15)
                        </Text>
                        <View style={styles.chipsRow}>
                            {QUESTION_COUNTS.map((count) => (
                                <TagChip
                                    key={count}
                                    label={`${count} Questions`}
                                    selected={questionCount === count}
                                    onPress={() => setQuestionCount(count)}
                                />
                            ))}
                        </View>
                    </View>

                    <Text style={[styles.hint, { color: theme.textMuted }]}>
                        AI drafts always open in the Quiz Editor first so you can verify and
                        fix answers before publishing.
                    </Text>

                    <Button
                        title={
                            generating ? 'Generating Draft...' : 'Generate Editable Draft'
                        }
                        onPress={handleGenerate}
                        loading={generating}
                        disabled={!hasKey}
                    />
                </Card>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    container: {
        padding: 16,
        gap: 16,
        paddingBottom: 32,
    },
    card: {
        gap: 14,
    },
    keyStatusCard: {
        gap: 4,
    },
    keyStatusText: {
        fontSize: 14,
        fontWeight: '700',
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
    },
    hint: {
        fontSize: 12,
        lineHeight: 18,
    },
    pickerRow: {
        flexDirection: 'row',
        gap: 8,
    },
    pickerBtn: {
        flex: 1,
        borderWidth: 1,
        borderRadius: 10,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    pickerText: {
        fontSize: 12,
        fontWeight: '600',
    },
    attachmentsList: {
        gap: 8,
    },
    attachmentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 10,
        padding: 8,
        gap: 10,
    },
    thumb: {
        width: 40,
        height: 40,
        borderRadius: 6,
    },
    docIcon: {
        width: 40,
        height: 40,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    attachmentMeta: {
        flex: 1,
        gap: 2,
    },
    attachmentName: {
        fontSize: 13,
        fontWeight: '600',
    },
    removeAttachBtn: {
        padding: 2,
    },
    fieldGroup: {
        gap: 8,
    },
    chipsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    multilineInput: {
        minHeight: 76,
        textAlignVertical: 'top',
    },
    banner: {
        borderWidth: 1,
        borderRadius: 10,
        padding: 12,
    },
    bannerText: {
        fontSize: 13,
        lineHeight: 18,
    },
});