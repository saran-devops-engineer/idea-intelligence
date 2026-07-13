import type { AppContainer } from "@/infrastructure/di/container";
import { IdeaStorageService } from "@/application/services/idea-storage-service";
import { IdeaQueryService } from "@/application/services/idea-query-service";
import { SettingsStorageService } from "@/application/services/settings-storage-service";
import {
  AnalysisStorageService,
  ConversationStorageService,
  TaxonomyStorageService,
  TranscriptStorageService,
} from "@/application/services/entity-storage-services";

import { TranscriptionService } from "@/application/speech/transcription-service";

import { InterviewService } from "@/application/services/interview-service";
import { KnowledgeService } from "@/application/services/knowledge-service";

import { RecordingSessionService } from "@/application/services/recording-session-service";
import { AttachmentStorageService } from "@/application/storage/attachment-storage-service";

export interface ApplicationServices {
  ideas: IdeaStorageService;
  ideaQueries: IdeaQueryService;
  settings: SettingsStorageService;
  conversations: ConversationStorageService;
  transcripts: TranscriptStorageService;
  analyses: AnalysisStorageService;
  taxonomy: TaxonomyStorageService;
  attachments: AttachmentStorageService;
  recording: RecordingSessionService;
  transcription: TranscriptionService;
  interview: InterviewService;
  knowledge: KnowledgeService;
}

export function createApplicationServices(container: AppContainer): ApplicationServices {
  const { storage, logger, providers } = container;
  return {
    ideas: new IdeaStorageService(storage, logger),
    ideaQueries: new IdeaQueryService(storage),
    settings: new SettingsStorageService(storage, logger),
    conversations: new ConversationStorageService(storage, logger),
    transcripts: new TranscriptStorageService(storage, logger),
    analyses: new AnalysisStorageService(storage, logger),
    taxonomy: new TaxonomyStorageService(storage, logger),
    attachments: new AttachmentStorageService(storage.attachments, logger),
    recording: new RecordingSessionService(storage, logger),
    transcription: new TranscriptionService(storage, logger, providers),
    interview: new InterviewService(storage, logger, providers),
    knowledge: new KnowledgeService(storage, logger, providers),
  };
}
