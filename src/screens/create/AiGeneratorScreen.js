import React, { useCallback, useState } from 'react';
import {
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
import { useToast } from '../../context/ToastContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import TagChip from '../../components/TagChip';
import PressableScale from '../../components/PressableScale';
import AiLoadingModal from '../../components/AiLoadingModal';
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
import { hapticLight, hapticSelection } from '../../utils/haptics';
import { FONTS } from '../../utils/typography';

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
    const { showToast } = useToast();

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
            showToast('API key saved securely on this device', 'success');
        } catch (error) {
            showToast(error.message || 'Could not save API key.', 'error');
        } finally {
            setSavingKey(false);
        }
    }

    function addImageAsset(asset) {
        const hasDoc = attachments.some((item) => item.type === 'document');
        const currentImages = attachments.filter((item) => item.type === 'image');

        if (hasDoc) {
            showToast(
                'Remove the attached document first to add photos (1 file or up to 3 images)',
                'info'
            );
            return;
        }

        if (currentImages.length >= MAX_IMAGE_ATTACHMENTS) {
            showToast(
                `You can attach at most ${MAX_IMAGE_ATTACHMENTS} images per quiz`,
                'info'
            );
            return;
        }

        if (asset.fileSize && asset.fileSize > MAX_ATTACHMENT_BYTES) {
            showToast('Each image must be under 5 MB', 'error');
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
        showToast('Photo attached', 'success');
    }

    async function handleTakePhoto() {
        hapticLight();
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
            showToast(
                'Allow camera access in phone settings to photograph notes',
                'error'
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
        hapticLight();
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            showToast('Allow photo access to select screenshots or notes', 'error');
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
        hapticLight();
        const result = await DocumentPicker.getDocumentAsync({
            type: ['application/pdf', 'text/plain', 'text/markdown'],
            copyToCacheDirectory: true,
            multiple: false,
        });

        if (result.canceled || !result.assets?.[0]) return;

        const file = result.assets[0];
        if (file.size && file.size > MAX_ATTACHMENT_BYTES) {
            showToast('Keep PDF and text files under 5 MB', 'error');
            return;
        }

        const nextDoc = {
            id: `doc_${Date.now()}`,
            type: 'document',
            uri: file.uri,
            file: file.file,
            name: file.name || 'study-material.pdf',
            mimeType: file.mimeType || 'application/pdf',
            size: file.size || 0,
        };

        const hadImages = attachments.some((item) => item.type === 'image');
        setAttachments([nextDoc]);
        if (fieldErrors.topic) {
            setFieldErrors((prev) => ({ ...prev, topic: null }));
        }

        showToast(
            hadImages
                ? `Switched attachment to ${nextDoc.name}`
                : `Attached ${nextDoc.name}`,
            'success'
        );
    }

    function handleRemoveAttachment(id) {
        hapticSelection();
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
        if (!isValid) {
            showToast('Enter a topic or attach study material first', 'error');
            return;
        }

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

            showToast(
                `Draft ready (${draft.questions.length} questions)`,
                'success'
            );

            navigation.navigate('QuizEditor', {
                mode: 'aiDraft',
                draft,
                sessionKey: String(Date.now()),
            });
        } catch (error) {
            const msg = error.message || 'Failed to generate quiz draft.';
            setErrorMessage(msg);
            showToast('Could not generate draft', 'error');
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
                showsVerticalScrollIndicator={false}
            >
                {!hasKey ? (
                    <Card style={styles.card}>
                        <Text style={[styles.sectionTitle, { color: theme.text }]}>
                            Bring Your Own AI Key (BYOK)
                        </Text>
                        <Text style={[styles.hint, { color: theme.textMuted }]}>
                            Your key is stored encrypted on this device with Expo SecureStore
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
                        <View style={styles.keyStatusRow}>
                            <Ionicons
                                name="checkmark-circle"
                                size={18}
                                color={theme.success}
                            />
                            <Text style={[styles.keyStatusText, { color: theme.text }]}>
                                {provider === 'openai' ? 'OpenAI' : 'Google Gemini'} key ready
                                on device
                            </Text>
                        </View>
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
                        5 MB). Files stay temporary and never upload to Firebase.
                    </Text>

                    <View style={styles.pickerRow}>
                        {Platform.OS !== 'web' ? (
                            <PressableScale
                                activeScale={0.95}
                                disabled={generating}
                                onPress={handleTakePhoto}
                                style={styles.pickerFlex}
                                contentStyle={[
                                    styles.pickerBtn,
                                    {
                                        backgroundColor: theme.background,
                                        borderColor: theme.border,
                                    },
                                ]}
                            >
                                <View
                                    style={[
                                        styles.pickerIconWrap,
                                        { backgroundColor: theme.accentSoft },
                                    ]}
                                >
                                    <Ionicons
                                        name="camera-outline"
                                        size={20}
                                        color={theme.accent}
                                    />
                                </View>
                                <Text style={[styles.pickerText, { color: theme.text }]}>
                                    Camera
                                </Text>
                            </PressableScale>
                        ) : null}

                        <PressableScale
                            activeScale={0.95}
                            disabled={generating}
                            onPress={handlePickImage}
                            style={styles.pickerFlex}
                            contentStyle={[
                                styles.pickerBtn,
                                {
                                    backgroundColor: theme.background,
                                    borderColor: theme.border,
                                },
                            ]}
                        >
                            <View
                                style={[
                                    styles.pickerIconWrap,
                                    { backgroundColor: theme.accentSoft },
                                ]}
                            >
                                <Ionicons
                                    name="images-outline"
                                    size={20}
                                    color={theme.accent}
                                />
                            </View>
                            <Text style={[styles.pickerText, { color: theme.text }]}>
                                Gallery
                            </Text>
                        </PressableScale>

                        <PressableScale
                            activeScale={0.95}
                            disabled={generating}
                            onPress={handlePickDocument}
                            style={styles.pickerFlex}
                            contentStyle={[
                                styles.pickerBtn,
                                {
                                    backgroundColor: theme.background,
                                    borderColor: theme.border,
                                },
                            ]}
                        >
                            <View
                                style={[
                                    styles.pickerIconWrap,
                                    { backgroundColor: theme.accentSoft },
                                ]}
                            >
                                <Ionicons
                                    name="document-text-outline"
                                    size={20}
                                    color={theme.accent}
                                />
                            </View>
                            <Text style={[styles.pickerText, { color: theme.text }]}>
                                PDF / TXT
                            </Text>
                        </PressableScale>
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
                                        <Image source={{ uri: item.uri }} style={styles.thumb} />
                                    ) : (
                                        <View
                                            style={[
                                                styles.docIcon,
                                                { backgroundColor: theme.accentSoft },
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
                                            <Text
                                                style={[
                                                    styles.attachmentSize,
                                                    { color: theme.textMuted },
                                                ]}
                                            >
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
                                {
                                    borderColor: theme.danger,
                                    backgroundColor: theme.dangerSoft,
                                },
                            ]}
                        >
                            <Ionicons name="alert-circle" size={18} color={theme.danger} />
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
                        <Text style={[styles.label, { color: theme.text }]}>
                            Difficulty
                        </Text>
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
            <AiLoadingModal
                visible={generating}
                questionCount={questionCount}
                hasAttachments={hasAttachments}
            />
        </KeyboardAvoidingView>);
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
        gap: 6,
    },
    keyStatusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    keyStatusText: {
        fontSize: 14,
        fontFamily: FONTS.bold,
    },
    sectionTitle: {
        fontSize: 17,
        fontFamily: FONTS.bold,
    },
    label: {
        fontSize: 13.5,
        fontFamily: FONTS.semibold,
    },
    hint: {
        fontSize: 12.5,
        fontFamily: FONTS.regular,
        lineHeight: 18,
    },
    pickerRow: {
        flexDirection: 'row',
        gap: 8,
    },
    pickerFlex: {
        flex: 1,
    },
    pickerBtn: {
        borderWidth: 1,
        borderRadius: 14,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    pickerIconWrap: {
        width: 36,
        height: 36,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    pickerText: {
        fontSize: 12,
        fontFamily: FONTS.semibold,
    },
    attachmentsList: {
        gap: 8,
    },
    attachmentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 12,
        padding: 8,
        gap: 10,
    },
    thumb: {
        width: 42,
        height: 42,
        borderRadius: 8,
    },
    docIcon: {
        width: 42,
        height: 42,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    attachmentMeta: {
        flex: 1,
        gap: 2,
    },
    attachmentName: {
        fontSize: 13,
        fontFamily: FONTS.semibold,
    },
    attachmentSize: {
        fontSize: 11,
        fontFamily: FONTS.medium,
        fontVariant: ['tabular-nums'],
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
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
    },
    bannerText: {
        flex: 1,
        fontSize: 13,
        fontFamily: FONTS.medium,
        lineHeight: 18,
    },
});