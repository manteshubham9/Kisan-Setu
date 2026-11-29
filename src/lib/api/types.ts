import type { components } from "./generated/schema";

export type SchemaComponents = components["schemas"];

export type TrustClass = SchemaComponents["TrustClass"];
export type VerificationState = SchemaComponents["VerificationState"];
export type SchemeLevel = SchemaComponents["SchemeLevel"];
export type SchemeStatus = SchemaComponents["SchemeStatus"];
export type LocalizedText = SchemaComponents["LocalizedText"];
export type SourceRef = SchemaComponents["SourceRef"];
export type Trust = SchemaComponents["Trust"];
export type ProblemDetails = SchemaComponents["ProblemDetails"];
export type SchemeSummary = SchemaComponents["SchemeSummary"];
export type SchemeFact = SchemaComponents["SchemeFact"];
export type SchemeVersionEntry = SchemaComponents["SchemeVersionEntry"];
export type SchemeFaq = SchemaComponents["SchemeFaq"];
export type EligibilityRuleItem = SchemaComponents["EligibilityRuleItem"];
export type BenefitFormulaInput = SchemaComponents["BenefitFormulaInput"];
export type BenefitFormula = SchemaComponents["BenefitFormula"];
export type SchemeDetail = SchemaComponents["SchemeDetail"];
export type SchemePageResponse = SchemaComponents["SchemePageResponse"];
export type SearchSuggestion = SchemaComponents["SearchSuggestion"];
export type DocumentItem = SchemaComponents["DocumentItem"];
export type SchemeChecklistResponse = SchemaComponents["SchemeChecklistResponse"];
export type ApplyStep = SchemaComponents["ApplyStep"];
export type SchemeApplyStepsResponse = SchemaComponents["SchemeApplyStepsResponse"];
export type FarmerProfileInput = SchemaComponents["FarmerProfileInput"];
export type EligibilityEvaluateRequest = SchemaComponents["EligibilityEvaluateRequest"];
export type EligibilityOutcome = SchemaComponents["EligibilityOutcome"];
export type EligibilityReason = SchemaComponents["EligibilityReason"];
export type MissingFieldNote = SchemaComponents["MissingFieldNote"];
export type NextStepAction = SchemaComponents["NextStepAction"];
export type EstimatedBenefitSummary = SchemaComponents["EstimatedBenefitSummary"];
export type EligibilityResultItem = SchemaComponents["EligibilityResultItem"];
export type EligibilityEvaluateResponse = SchemaComponents["EligibilityEvaluateResponse"];
export type RulesetSchemeEntry = SchemaComponents["RulesetSchemeEntry"];
export type RulesetBundleResponse = SchemaComponents["RulesetBundleResponse"];
export type BenefitEstimateRequest = SchemaComponents["BenefitEstimateRequest"];
export type CashFlowItem = SchemaComponents["CashFlowItem"];
export type BenefitEstimateResponse = SchemaComponents["BenefitEstimateResponse"];
export type StateCoverageStatus = SchemaComponents["StateCoverageStatus"];
export type StateSummary = SchemaComponents["StateSummary"];
export type StateCoverageDetail = SchemaComponents["StateCoverageDetail"];
export type StateDistrictItem = SchemaComponents["StateDistrictItem"];
export type StateDistrictsResponse = SchemaComponents["StateDistrictsResponse"];
export type OfficeItem = SchemaComponents["OfficeItem"];
export type ContactHelpline = SchemaComponents["ContactHelpline"];
export type AssistantCitation = SchemaComponents["AssistantCitation"];
export type AssistantSuggestedAction = SchemaComponents["AssistantSuggestedAction"];
export type AssistantQueryRequest = SchemaComponents["AssistantQueryRequest"];
export type AssistantQueryResponse = SchemaComponents["AssistantQueryResponse"];
export type ReportRequest = SchemaComponents["ReportRequest"];
export type ReportResponse = SchemaComponents["ReportResponse"];
export type CallbackRequestPayload = SchemaComponents["CallbackRequestPayload"];
export type CallbackRequestResponse = SchemaComponents["CallbackRequestResponse"];
export type AttachmentUploadRequest = SchemaComponents["AttachmentUploadRequest"];
export type SignedUploadResponse = SchemaComponents["SignedUploadResponse"];
export type AttachmentConfirmRequest = SchemaComponents["AttachmentConfirmRequest"];
export type AttachmentConfirmResponse = SchemaComponents["AttachmentConfirmResponse"];
export type OtpRequestPayload = SchemaComponents["OtpRequestPayload"];
export type OtpRequestResponse = SchemaComponents["OtpRequestResponse"];
export type OtpVerifyPayload = SchemaComponents["OtpVerifyPayload"];
export type AuthSessionResponse = SchemaComponents["AuthSessionResponse"];
export type UserAccount = SchemaComponents["UserAccount"];
export type UserPatchPayload = SchemaComponents["UserPatchPayload"];
export type SavedProfile = SchemaComponents["SavedProfile"];
export type SavedProfileCreate = SchemaComponents["SavedProfileCreate"];
export type SavedSchemeEntry = SchemaComponents["SavedSchemeEntry"];
export type ApplicationStage = SchemaComponents["ApplicationStage"];
export type ApplicationEvent = SchemaComponents["ApplicationEvent"];
export type TrackedApplication = SchemaComponents["TrackedApplication"];
export type CreateApplicationPayload = SchemaComponents["CreateApplicationPayload"];
export type PatchApplicationPayload = SchemaComponents["PatchApplicationPayload"];
export type ApplicationEventCreate = SchemaComponents["ApplicationEventCreate"];
export type ChecklistStateValue = SchemaComponents["ChecklistStateValue"];
export type UserChecklistState = SchemaComponents["UserChecklistState"];
export type ReminderItem = SchemaComponents["ReminderItem"];
export type ReminderCreatePayload = SchemaComponents["ReminderCreatePayload"];
export type ConsentRecord = SchemaComponents["ConsentRecord"];
export type DataExportResponse = SchemaComponents["DataExportResponse"];

export interface SchemesQueryParams {
  q?: string;
  state?: string;
  district?: string;
  level?: SchemeLevel;
  sector?: string;
  benefitType?: string;
  farmerType?: string;
  status?: SchemeStatus;
  includeUnverified?: boolean;
  cursor?: string;
  limit?: number;
}

export class ApiClientError extends Error {
  public readonly problem: ProblemDetails;

  constructor(problem: ProblemDetails) {
    super(problem.detail ?? problem.title);
    this.name = "ApiClientError";
    this.problem = problem;
  }
}

export interface ApiClient {
  getSchemes(params?: SchemesQueryParams): Promise<SchemePageResponse>;
  getSchemeBySlug(slug: string): Promise<SchemeDetail>;
  getSchemeChecklist(slug: string): Promise<SchemeChecklistResponse>;
  getSchemeApplySteps(slug: string): Promise<SchemeApplyStepsResponse>;
  suggestSearch(q: string, state?: string): Promise<SearchSuggestion[]>;
  evaluateEligibility(payload: EligibilityEvaluateRequest): Promise<EligibilityEvaluateResponse>;
  getRulesetBundle(stateCode: string): Promise<RulesetBundleResponse>;
  estimateBenefit(payload: BenefitEstimateRequest): Promise<BenefitEstimateResponse>;
  getStates(): Promise<StateSummary[]>;
  getStateCoverage(code: string): Promise<StateCoverageDetail>;
  getStateDistricts(code: string): Promise<StateDistrictsResponse>;
  getOffices(state?: string, district?: string): Promise<OfficeItem[]>;
  getContacts(state?: string): Promise<ContactHelpline[]>;
  queryAssistant(payload: AssistantQueryRequest): Promise<AssistantQueryResponse>;
  submitReport(payload: ReportRequest): Promise<ReportResponse>;
  requestCallback(payload: CallbackRequestPayload): Promise<CallbackRequestResponse>;
  requestOtp(payload: OtpRequestPayload): Promise<OtpRequestResponse>;
  verifyOtp(payload: OtpVerifyPayload): Promise<AuthSessionResponse>;
  refreshSession(): Promise<AuthSessionResponse>;
  logout(): Promise<void>;
  getMe(): Promise<UserAccount>;
  patchMe(payload: UserPatchPayload): Promise<UserAccount>;
  deleteMe(): Promise<void>;
  getProfiles(): Promise<SavedProfile[]>;
  createProfile(payload: SavedProfileCreate): Promise<SavedProfile>;
  patchProfile(profileId: string, payload: SavedProfileCreate): Promise<SavedProfile>;
  deleteProfile(profileId: string): Promise<void>;
  getSavedSchemes(): Promise<SavedSchemeEntry[]>;
  saveScheme(schemeId: string): Promise<SavedSchemeEntry>;
  removeSavedScheme(schemeId: string): Promise<void>;
  getApplications(): Promise<TrackedApplication[]>;
  getApplicationById(applicationId: string): Promise<TrackedApplication>;
  createApplication(payload: CreateApplicationPayload): Promise<TrackedApplication>;
  patchApplication(
    applicationId: string,
    payload: PatchApplicationPayload,
  ): Promise<TrackedApplication>;
  deleteApplication(applicationId: string): Promise<void>;
  addApplicationEvent(
    applicationId: string,
    payload: ApplicationEventCreate,
  ): Promise<TrackedApplication>;
  requestAttachmentUpload(
    applicationId: string,
    payload: AttachmentUploadRequest,
  ): Promise<SignedUploadResponse>;
  uploadToSignedUrl(signed: SignedUploadResponse, file: Blob): Promise<string | undefined>;
  confirmAttachmentUpload(
    applicationId: string,
    attachmentId: string,
    payload: AttachmentConfirmRequest,
  ): Promise<AttachmentConfirmResponse>;
  getUserChecklist(schemeId: string): Promise<UserChecklistState>;
  putUserChecklist(
    schemeId: string,
    items: Record<string, ChecklistStateValue>,
  ): Promise<UserChecklistState>;
  getReminders(): Promise<ReminderItem[]>;
  createReminder(payload: ReminderCreatePayload): Promise<ReminderItem>;
  updateReminder(
    reminderId: string,
    status: "PENDING" | "DONE" | "DISMISSED",
  ): Promise<ReminderItem>;
  deleteReminder(reminderId: string): Promise<void>;
  getConsents(): Promise<ConsentRecord[]>;
  updateConsent(
    purpose: "PROFILE_SYNC" | "REMINDERS_SMS" | "HELPER_ASSISTANCE",
    granted: boolean,
  ): Promise<ConsentRecord[]>;
  exportMyData(): Promise<DataExportResponse>;
}
