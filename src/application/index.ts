/**
 * Application layer — storage services and read-model queries.
 * Use-cases for features arrive in Phase 4+.
 */
export { createApplicationServices, type ApplicationServices } from "@/application/services/index";
export { RecordingSessionService } from "@/application/services/recording-session-service";
export { AttachmentStorageService } from "@/application/storage/attachment-storage-service";
export { TranscriptionService } from "@/application/speech/transcription-service";
export { InterviewService } from "@/application/services/interview-service";
export { KnowledgeService } from "@/application/services/knowledge-service";
export { KnowledgeCompiler } from "@/application/knowledge/knowledge-compiler";
export { AiOrchestratorService } from "@/application/ai/ai-orchestrator";
