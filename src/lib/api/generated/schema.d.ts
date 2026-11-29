export interface paths {
    "/schemes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Search and filter schemes */
        get: {
            parameters: {
                query?: {
                    q?: string;
                    state?: string;
                    district?: string;
                    level?: components["schemas"]["SchemeLevel"];
                    sector?: string;
                    benefitType?: string;
                    farmerType?: string;
                    status?: components["schemas"]["SchemeStatus"];
                    cursor?: string;
                    limit?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Scheme list */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SchemePageResponse"];
                    };
                };
                /** @description Validation error */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/schemes/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get full scheme detail */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Scheme detail */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SchemeDetail"];
                    };
                };
                /** @description Scheme not found */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/schemes/{slug}/checklist": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get scheme document checklist */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Checklist */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SchemeChecklistResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/schemes/{slug}/apply-steps": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get online and offline application steps */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Apply steps */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SchemeApplyStepsResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/search/suggest": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Typeahead search suggestions */
        get: {
            parameters: {
                query: {
                    q: string;
                    state?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Suggestions */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SearchSuggestion"][];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/eligibility/evaluate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Evaluate preliminary eligibility for verified and stale schemes */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["EligibilityEvaluateRequest"];
                };
            };
            responses: {
                /** @description Preliminary evaluation results */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["EligibilityEvaluateResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/eligibility/rulesets/{stateCode}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Fetch versioned offline ruleset bundle for a state */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    stateCode: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Versioned ruleset bundle */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RulesetBundleResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/benefits/estimate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Estimate benefit range from verified scheme formula */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["BenefitEstimateRequest"];
                };
            };
            responses: {
                /** @description Estimated benefit breakdown */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["BenefitEstimateResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/states": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List all states and UTs with public coverage status */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Coverage list */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["StateSummary"][];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/states/{code}/coverage": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get detailed coverage for a state or UT */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    code: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description State coverage detail */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["StateCoverageDetail"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/states/{code}/districts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get versioned districts list for a state or UT */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    code: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Versioned state/UT districts payload */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["StateDistrictsResponse"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/assistant/query": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Query the Sahayak AI assistant (backend LLM call; citations and refusals enforced) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["AssistantQueryRequest"];
                };
            };
            responses: {
                /** @description Assistant response with verified citations or general guidance label */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AssistantQueryResponse"];
                    };
                };
                /** @description Invalid assistant request */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/offices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List facilitation offices (CSC, KVK, block office) */
        get: {
            parameters: {
                query?: {
                    state?: string;
                    district?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Offices list */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OfficeItem"][];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/contacts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List verified official helplines */
        get: {
            parameters: {
                query?: {
                    state?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Helplines list */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ContactHelpline"][];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Report scheme error, suspicious site, or broken link */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ReportRequest"];
                };
            };
            responses: {
                /** @description Report accepted */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ReportResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/callback-requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Request a consent-recorded partner callback
         * @description Dedicated callback intake endpoint (replaces legacy /reports callbacks). Retention note: the farmer's phone number is used only for one free assistance callback by a vetted partner and is automatically deleted within 14 days.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CallbackRequestPayload"];
                };
            };
            responses: {
                /** @description Callback queued */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CallbackRequestResponse"];
                    };
                };
                /** @description Consent or phone validation failed */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/otp/request": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Request OTP to mobile number */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["OtpRequestPayload"];
                };
            };
            responses: {
                /** @description OTP sent */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["OtpRequestResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/otp/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Verify mobile OTP and issue access token */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["OtpVerifyPayload"];
                };
            };
            responses: {
                /** @description Authenticated session */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AuthSessionResponse"];
                    };
                };
                /** @description Invalid OTP */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Refresh short-lived access token */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Refreshed session */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AuthSessionResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Log out current session */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Logged out */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get current user account */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Account info */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserAccount"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        /** Erase account and all user data (DPDP right to erasure) */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Account deleted */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        options?: never;
        head?: never;
        /** Update language and notification settings */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["UserPatchPayload"];
                };
            };
            responses: {
                /** @description Updated account */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserAccount"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/me/profiles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List farmer profiles under account (family and helper-managed) */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Profiles list */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SavedProfile"][];
                    };
                };
            };
        };
        put?: never;
        /** Create farmer profile */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SavedProfileCreate"];
                };
            };
            responses: {
                /** @description Created profile */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SavedProfile"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/profiles/{profileId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete farmer profile */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    profileId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Profile deleted */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        options?: never;
        head?: never;
        /** Update farmer profile */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    profileId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SavedProfileCreate"];
                };
            };
            responses: {
                /** @description Updated profile */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SavedProfile"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/me/saved": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List saved schemes */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Saved schemes */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SavedSchemeEntry"][];
                    };
                };
            };
        };
        put?: never;
        /** Save a scheme */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        schemeId: string;
                    };
                };
            };
            responses: {
                /** @description Scheme saved */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SavedSchemeEntry"];
                    };
                };
            };
        };
        /** Remove a saved scheme by query parameter */
        delete: {
            parameters: {
                query: {
                    schemeId: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Removed */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/applications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List self-tracked applications */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Applications list */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TrackedApplication"][];
                    };
                };
            };
        };
        put?: never;
        /** Create self-tracked application */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CreateApplicationPayload"];
                };
            };
            responses: {
                /** @description Created application */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TrackedApplication"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/applications/{applicationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get tracked application detail */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    applicationId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Application detail */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TrackedApplication"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        /** Delete tracked application */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    applicationId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Deleted */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        options?: never;
        head?: never;
        /** Update tracked application */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    applicationId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["PatchApplicationPayload"];
                };
            };
            responses: {
                /** @description Updated application */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TrackedApplication"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/me/applications/{applicationId}/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Append status change or note event to tracked application */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    applicationId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ApplicationEventCreate"];
                };
            };
            responses: {
                /** @description Event recorded */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TrackedApplication"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/applications/{applicationId}/attachments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Request a short-lived signed upload URL for an application proof attachment (image or PDF under 5 MB) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    applicationId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["AttachmentUploadRequest"];
                };
            };
            responses: {
                /** @description Signed upload target issued */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SignedUploadResponse"];
                    };
                };
                /** @description Unsupported file type or size */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/applications/{applicationId}/attachments/{attachmentId}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Confirm an uploaded application proof attachment after signed PUT upload */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    applicationId: string;
                    attachmentId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["AttachmentConfirmRequest"];
                };
            };
            responses: {
                /** @description Attachment confirmed and recorded */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AttachmentConfirmResponse"];
                    };
                };
                /** @description Invalid attachment metadata */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/problem+json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/checklists/{schemeId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get user document checklist state for a scheme */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    schemeId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Checklist state */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserChecklistState"];
                    };
                };
            };
        };
        /** Update user document checklist state for a scheme */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    schemeId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        items: {
                            [key: string]: components["schemas"]["ChecklistStateValue"];
                        };
                    };
                };
            };
            responses: {
                /** @description Saved checklist state */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["UserChecklistState"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/reminders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List user reminders */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Reminders list */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ReminderItem"][];
                    };
                };
            };
        };
        put?: never;
        /** Create reminder */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ReminderCreatePayload"];
                };
            };
            responses: {
                /** @description Reminder created */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ReminderItem"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/reminders/{reminderId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete reminder */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    reminderId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Deleted */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        options?: never;
        head?: never;
        /** Update reminder status */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    reminderId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        status?: "PENDING" | "DONE" | "DISMISSED";
                    };
                };
            };
            responses: {
                /** @description Updated reminder */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ReminderItem"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/me/consents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get purpose-wise user consent records */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Consents list */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ConsentRecord"][];
                    };
                };
            };
        };
        /** Grant or withdraw a purpose-wise consent */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        purpose: "PROFILE_SYNC" | "REMINDERS_SMS" | "HELPER_ASSISTANCE";
                        granted: boolean;
                    };
                };
            };
            responses: {
                /** @description Updated consents */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ConsentRecord"][];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/data-export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Export all user data in portable JSON */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Exported user data */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["DataExportResponse"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** @enum {string} */
        TrustClass: "VERIFIED" | "PRELIMINARY" | "ESTIMATE" | "SELF_REPORTED" | "LIVE_CONFIRMED";
        /** @enum {string} */
        VerificationState: "UNVERIFIED" | "UNDER_REVIEW" | "VERIFIED" | "STALE" | "WITHDRAWN";
        /** @enum {string} */
        SchemeLevel: "CENTRAL" | "STATE" | "DISTRICT" | "REGION";
        /** @enum {string} */
        SchemeStatus: "UPCOMING" | "OPEN" | "ONGOING" | "CLOSED" | "DISCONTINUED";
        LocalizedText: {
            en: string;
            hi?: string;
            mr?: string;
        } & {
            [key: string]: string;
        };
        SourceRef: {
            id: string;
            title: string;
            publisher: string;
            /** Format: uri */
            url: string;
            docRef?: string;
            /** Format: date */
            retrievedAt: string;
        };
        Trust: {
            class: components["schemas"]["TrustClass"];
            verificationState: components["schemas"]["VerificationState"];
            /** Format: date */
            verifiedAt?: string;
            /** Format: date */
            expiresAt?: string;
            sources: components["schemas"]["SourceRef"][];
            rulesetVersion?: string;
            /** Format: date-time */
            fetchedAt?: string;
        };
        ProblemDetails: {
            /** Format: uri */
            type: string;
            title: string;
            status: number;
            detail?: string;
            instance?: string;
            /** @enum {string} */
            code: "AUTH_OTP_INVALID" | "AUTH_RATE_LIMITED" | "SCHEME_NOT_PUBLISHED" | "SCHEME_STALE" | "PROFILE_INCOMPLETE" | "CONSENT_REQUIRED" | "VALIDATION_FAILED" | "FORBIDDEN_ROLE" | "UNAUTHORIZED" | "NOT_FOUND" | "UPSTREAM_UNAVAILABLE" | "RATE_LIMITED";
            messageKey?: string;
            traceId: string;
        };
        SchemeSummary: {
            id: string;
            slug: string;
            title: components["schemas"]["LocalizedText"];
            oneLineBenefit: components["schemas"]["LocalizedText"];
            level: components["schemas"]["SchemeLevel"];
            stateCode?: string;
            districtCode?: string;
            departmentName?: components["schemas"]["LocalizedText"];
            sector: string;
            benefitType: string;
            farmerTypes: string[];
            status: components["schemas"]["SchemeStatus"];
            /** Format: date */
            deadline?: string;
            maxBenefitInr?: number;
            audioUri?: string;
            fixtures?: boolean;
            trust: components["schemas"]["Trust"];
        };
        SchemeFact: {
            id: string;
            label: components["schemas"]["LocalizedText"];
            value: components["schemas"]["LocalizedText"];
            trust: components["schemas"]["Trust"];
        };
        SchemeVersionEntry: {
            versionNo: string;
            /** Format: date */
            effectiveFrom: string;
            changeNote: components["schemas"]["LocalizedText"];
            verifiedByRole?: string;
        };
        SchemeFaq: {
            id: string;
            question: components["schemas"]["LocalizedText"];
            answer: components["schemas"]["LocalizedText"];
            trust: components["schemas"]["Trust"];
        };
        EligibilityRuleItem: {
            id: string;
            /** @enum {string} */
            field: "stateCode" | "districtCode" | "farmerType" | "tenure" | "landRange" | "activities" | "crops" | "socialCategory" | "gender" | "ageBand" | "hasBankAccount" | "shgMember" | "incomeBand";
            /** @enum {string} */
            operator: "eq" | "neq" | "in" | "not_in" | "lte" | "gte" | "contains_any";
            value: string | number | string[];
            /** @enum {string} */
            severity: "HARD" | "SOFT";
            recoverable?: boolean;
            messageKey: string;
            whyItMattersKey?: string;
            description: components["schemas"]["LocalizedText"];
        };
        BenefitFormulaInput: {
            key: string;
            label: components["schemas"]["LocalizedText"];
            unit: string;
            min: number;
            max: number;
            step: number;
            defaultValue: number;
        };
        BenefitFormula: {
            schemeSlug: string;
            /** @enum {string} */
            kind: "SUBSIDY_PERCENT" | "FIXED_INSTALLMENT" | "PREMIUM_COVERAGE";
            ratePercent?: number;
            installmentsCount?: number;
            installmentAmountInr?: number;
            formulaDisplay: components["schemas"]["LocalizedText"];
            inputs: components["schemas"]["BenefitFormulaInput"][];
            ceilingInr: number;
            /** Format: date */
            rateDate: string;
            cashFlowNote: components["schemas"]["LocalizedText"];
            assumptions?: components["schemas"]["LocalizedText"][];
            trust: components["schemas"]["Trust"];
        };
        SchemeDetail: components["schemas"]["SchemeSummary"] & {
            versionId: string;
            summary30s: components["schemas"]["LocalizedText"];
            overview: components["schemas"]["LocalizedText"];
            eligibilitySummary: components["schemas"]["LocalizedText"];
            rules: components["schemas"]["EligibilityRuleItem"][];
            benefitFormula?: components["schemas"]["BenefitFormula"];
            /** Format: uri */
            officialPortalUrl: string;
            helplinePhone?: string;
            facts: components["schemas"]["SchemeFact"][];
            faqs: components["schemas"]["SchemeFaq"][];
            versionHistory: components["schemas"]["SchemeVersionEntry"][];
        };
        SchemePageResponse: {
            items: components["schemas"]["SchemeSummary"][];
            nextCursor?: string | null;
            totalMatched: number;
            unverifiedInScope: number;
        };
        SearchSuggestion: {
            slug: string;
            title: components["schemas"]["LocalizedText"];
            level: components["schemas"]["SchemeLevel"];
            verificationState: components["schemas"]["VerificationState"];
        };
        DocumentItem: {
            id: string;
            slug: string;
            name: components["schemas"]["LocalizedText"];
            /** @enum {string} */
            requirement: "REQUIRED" | "CONDITIONAL" | "OPTIONAL";
            conditionNote?: components["schemas"]["LocalizedText"];
            whatItIs: components["schemas"]["LocalizedText"];
            whereToGet: components["schemas"]["LocalizedText"];
            typicalTime: components["schemas"]["LocalizedText"];
            typicalCost: components["schemas"]["LocalizedText"];
            validity: components["schemas"]["LocalizedText"];
            commonMistakes: components["schemas"]["LocalizedText"];
            trust: components["schemas"]["Trust"];
        };
        SchemeChecklistResponse: {
            schemeId: string;
            schemeSlug: string;
            items: components["schemas"]["DocumentItem"][];
            trust: components["schemas"]["Trust"];
        };
        ApplyStep: {
            position: number;
            /** @enum {string} */
            track: "ONLINE" | "OFFLINE";
            title: components["schemas"]["LocalizedText"];
            instruction: components["schemas"]["LocalizedText"];
            /** Format: uri */
            portalUrl?: string;
        };
        SchemeApplyStepsResponse: {
            schemeId: string;
            schemeSlug: string;
            /** Format: uri */
            officialPortalUrl: string;
            onlineSteps: components["schemas"]["ApplyStep"][];
            offlineSteps: components["schemas"]["ApplyStep"][];
            trust: components["schemas"]["Trust"];
        };
        FarmerProfileInput: {
            stateCode: string;
            districtCode?: string;
            /** @enum {string} */
            farmerType?: "CROP" | "HORTICULTURE" | "DAIRY" | "POULTRY" | "FISHERIES" | "BEEKEEPING" | "ALLIED" | "MIXED";
            /** @enum {string} */
            tenure?: "OWNER" | "TENANT" | "SHARECROPPER" | "JOINT" | "LANDLESS_ALLIED";
            /** @enum {string} */
            landRange?: "NONE" | "UP_TO_1_HA" | "1_TO_2_HA" | "2_TO_5_HA" | "ABOVE_5_HA";
            activities?: string[];
            crops?: string[];
            /** @enum {string} */
            socialCategory?: "GENERAL" | "OBC" | "SC" | "ST" | "OTHER";
            /** @enum {string} */
            gender?: "FEMALE" | "MALE" | "OTHER";
            /** @enum {string} */
            ageBand?: "UNDER_18" | "18_TO_40" | "41_TO_60" | "ABOVE_60";
            /** @enum {string} */
            hasBankAccount?: "YES" | "NO" | "UNSURE";
            /** @enum {string} */
            shgMember?: "YES" | "NO" | "UNSURE";
            /** @enum {string} */
            incomeBand?: "BELOW_1L" | "1L_TO_3L" | "3L_TO_8L" | "ABOVE_8L";
        };
        EligibilityEvaluateRequest: {
            profile: components["schemas"]["FarmerProfileInput"];
            schemeIds?: string[];
            persist?: boolean;
        };
        /** @enum {string} */
        EligibilityOutcome: "LIKELY" | "MAYBE" | "ALMOST" | "NOT_ELIGIBLE" | "CANNOT_TELL";
        EligibilityReason: {
            ruleId: string;
            /** @enum {string} */
            status: "PASSED" | "FAILED" | "UNKNOWN";
            messageKey: string;
            params?: {
                [key: string]: unknown;
            };
            /** @enum {string} */
            severity: "HARD" | "SOFT";
        };
        MissingFieldNote: {
            field: string;
            whyItMatters: string;
        };
        NextStepAction: {
            /** @enum {string} */
            type: "SCHEME_DETAIL" | "CHECKLIST" | "APPLY_GUIDE" | "ALTERNATIVES" | "COMPLETE_PROFILE";
            ref: string;
        };
        EstimatedBenefitSummary: {
            min: number;
            max: number;
            /** @enum {string} */
            currency: "INR";
            assumptions: string[];
        };
        EligibilityResultItem: {
            schemeId: string;
            slug: string;
            title: components["schemas"]["LocalizedText"];
            outcome: components["schemas"]["EligibilityOutcome"];
            reasons: components["schemas"]["EligibilityReason"][];
            missing: components["schemas"]["MissingFieldNote"][];
            nextStep: components["schemas"]["NextStepAction"];
            estimatedBenefit?: components["schemas"]["EstimatedBenefitSummary"];
            isStale: boolean;
            trust: components["schemas"]["Trust"];
        };
        EligibilityEvaluateResponse: {
            rulesetVersion: string;
            /** Format: date-time */
            evaluatedAt: string;
            results: components["schemas"]["EligibilityResultItem"][];
            disclaimerKey: string;
        };
        RulesetSchemeEntry: {
            schemeId: string;
            slug: string;
            title: components["schemas"]["LocalizedText"];
            level: components["schemas"]["SchemeLevel"];
            stateCode: string | null;
            verificationState: components["schemas"]["VerificationState"];
            rules: components["schemas"]["EligibilityRuleItem"][];
            benefitFormula?: components["schemas"]["BenefitFormula"];
            trust: components["schemas"]["Trust"];
        };
        RulesetBundleResponse: {
            stateCode: string;
            rulesetVersion: string;
            /** Format: date-time */
            generatedAt: string;
            schemes: components["schemas"]["RulesetSchemeEntry"][];
        };
        BenefitEstimateRequest: {
            schemeSlug: string;
            inputs: {
                [key: string]: number;
            };
        };
        CashFlowItem: {
            /** @enum {string} */
            phase: "FARMER_SPEND" | "VERIFICATION" | "REIMBURSEMENT_OR_CREDIT";
            timing: components["schemas"]["LocalizedText"];
            description: components["schemas"]["LocalizedText"];
        };
        BenefitEstimateResponse: {
            schemeSlug: string;
            minInr: number;
            maxInr: number;
            ceilingInr: number;
            formulaText: components["schemas"]["LocalizedText"];
            assumptions: components["schemas"]["LocalizedText"][];
            cashFlowTimeline: components["schemas"]["CashFlowItem"][];
            /** Format: date */
            rateDate: string;
            trust: components["schemas"]["Trust"];
        };
        /** @enum {string} */
        StateCoverageStatus: "NOT_STARTED" | "INVENTORY_COMPLETE" | "PARTIALLY_VERIFIED" | "CORE_SCHEMES_VERIFIED" | "COMPREHENSIVELY_REVIEWED";
        StateSummary: {
            code: string;
            name: string;
            /** @enum {string} */
            type: "STATE" | "UT";
            coverageStatus: components["schemas"]["StateCoverageStatus"];
            verifiedCount: number;
            staleCount?: number;
            underReviewCount?: number;
            totalInventoryCount: number;
            /** Format: date */
            lastReviewedAt?: string | null;
        };
        StateDistrictItem: {
            code: string;
            name: string;
            lgdCode?: string;
        };
        StateDistrictsResponse: {
            stateCode: string;
            version: string;
            complete: boolean;
            sourceLabel: string;
            districts: components["schemas"]["StateDistrictItem"][];
        };
        AssistantCitation: {
            schemeSlug: string;
            sourceId: string;
            title: string;
            /** Format: uri */
            url: string;
        };
        AssistantSuggestedAction: {
            label: string;
            href: string;
            /** @enum {string} */
            type: "CHECK_ELIGIBILITY" | "VIEW_SCHEME" | "HUMAN_HELP" | "HELPLINE";
        };
        AssistantQueryRequest: {
            message: string;
            language: string;
            profileSummary?: {
                stateCode?: string;
                farmerType?: string;
                tenure?: string;
                landRange?: string;
                hasBankAccount?: string;
                shgMember?: string;
            };
        };
        AssistantQueryResponse: {
            answer: string;
            /** @enum {string} */
            sourceBasis: "VERIFIED_SOURCES" | "GENERAL_GUIDANCE";
            citations: components["schemas"]["AssistantCitation"][];
            suggestedActions: components["schemas"]["AssistantSuggestedAction"][];
            refusalReason?: string;
            isSample?: boolean;
            audioUri?: string;
        };
        StateCoverageDetail: components["schemas"]["StateSummary"] & {
            /** Format: uri */
            statePortalUrl?: string;
            districts: {
                code: string;
                name: string;
            }[];
            trust: components["schemas"]["Trust"];
        };
        OfficeItem: {
            id: string;
            name: string;
            /** @enum {string} */
            kind: "CSC" | "KVK" | "BLOCK_AGRICULTURE" | "DISTRICT_AGRICULTURE";
            stateCode: string;
            districtCode?: string;
            address: string;
            phone?: string;
            trust: components["schemas"]["Trust"];
        };
        ContactHelpline: {
            id: string;
            name: components["schemas"]["LocalizedText"];
            /** @enum {string} */
            scope: "NATIONAL" | "STATE";
            stateCode?: string;
            phone: string;
            hours: components["schemas"]["LocalizedText"];
            trust: components["schemas"]["Trust"];
        };
        ReportRequest: {
            /** @enum {string} */
            kind: "SCHEME_ERROR" | "SUSPICIOUS_SITE" | "BROKEN_LINK" | "ASSISTANT_FEEDBACK";
            schemeSlug?: string;
            suspiciousUrl?: string;
            description: string;
        };
        /** @description Consent-gated farmer callback request. Retention note: contact phone numbers are used for a single assistance callback by a vetted partner and automatically purged within 14 days. */
        CallbackRequestPayload: {
            /** @description 10-digit Indian mobile number; purged within 14 days after callback completion. */
            phone: string;
            /** @enum {string} */
            preferredLanguage: "en" | "as" | "bn" | "brx" | "doi" | "gu" | "hi" | "kn" | "ks" | "kok" | "mai" | "ml" | "mni" | "mr" | "ne" | "or" | "pa" | "sa" | "sat" | "sd" | "ta" | "te" | "ur";
            /** @description Question, scheme name, or assistance topic. */
            topic: string;
            /**
             * @description Explicit farmer consent is mandatory (must be true).
             * @enum {boolean}
             */
            consentGiven: true;
        };
        CallbackRequestResponse: {
            id: string;
            /** @enum {string} */
            status: "QUEUED";
            retentionNote: string;
            /** Format: date-time */
            expiresAt: string;
            /** Format: date-time */
            receivedAt: string;
        };
        AttachmentUploadRequest: {
            fileName: string;
            /** @enum {string} */
            mimeType: "image/jpeg" | "image/png" | "image/webp" | "image/gif" | "application/pdf";
            sizeBytes: number;
        };
        SignedUploadResponse: {
            attachmentId: string;
            /** Format: uri */
            uploadUrl: string;
            /** @enum {string} */
            method: "PUT";
            /** Format: date-time */
            expiresAt: string;
            maxBytes: number;
            headers?: {
                [key: string]: string;
            };
        };
        AttachmentConfirmRequest: {
            fileName: string;
            /** @enum {string} */
            mimeType: "image/jpeg" | "image/png" | "image/webp" | "image/gif" | "application/pdf";
            sizeBytes: number;
            etag?: string;
        };
        AttachmentConfirmResponse: {
            attachmentId: string;
            applicationId: string;
            fileName: string;
            mimeType: string;
            sizeBytes: number;
            /** @enum {string} */
            status: "CONFIRMED";
            /** Format: uri */
            mockUrl?: string;
            /** Format: date-time */
            confirmedAt: string;
        };
        ReportResponse: {
            id: string;
            /** @enum {string} */
            status: "QUEUED";
            /** Format: date-time */
            receivedAt: string;
        };
        OtpRequestPayload: {
            phone: string;
        };
        OtpRequestResponse: {
            requestId: string;
            expiresInSec: number;
            resendAfterSec?: number;
            maskedPhone: string;
        };
        OtpVerifyPayload: {
            requestId: string;
            phone: string;
            otp: string;
        };
        AuthSessionResponse: {
            accessToken: string;
            expiresInSec: number;
            user: components["schemas"]["UserAccount"];
        };
        UserAccount: {
            id: string;
            maskedPhone: string;
            /** @enum {string} */
            language: "en" | "as" | "bn" | "brx" | "doi" | "gu" | "hi" | "kn" | "ks" | "kok" | "mai" | "ml" | "mni" | "mr" | "ne" | "or" | "pa" | "sa" | "sat" | "sd" | "ta" | "te" | "ur";
            notificationChannels: {
                inApp: boolean;
                sms: boolean;
                push: boolean;
            };
            /** Format: date-time */
            createdAt: string;
        };
        UserPatchPayload: {
            /** @enum {string} */
            language?: "en" | "as" | "bn" | "brx" | "doi" | "gu" | "hi" | "kn" | "ks" | "kok" | "mai" | "ml" | "mni" | "mr" | "ne" | "or" | "pa" | "sa" | "sat" | "sd" | "ta" | "te" | "ur";
            notificationChannels?: {
                inApp?: boolean;
                sms?: boolean;
                push?: boolean;
            };
        };
        SavedProfile: components["schemas"]["FarmerProfileInput"] & {
            id: string;
            label: string;
            isHelperManaged: boolean;
            consentRecorded: boolean;
            /** Format: date-time */
            updatedAt: string;
        };
        SavedProfileCreate: components["schemas"]["FarmerProfileInput"] & {
            label: string;
            isHelperManaged?: boolean;
            consentRecorded?: boolean;
        };
        SavedSchemeEntry: {
            schemeId: string;
            slug: string;
            title: components["schemas"]["LocalizedText"];
            /** Format: date-time */
            savedAt: string;
            trust: components["schemas"]["Trust"];
        };
        /** @enum {string} */
        ApplicationStage: "SAVED" | "PREPARING" | "APPLIED" | "UNDER_PROCESS" | "APPROVED" | "REJECTED" | "PAID" | "WITHDRAWN";
        ApplicationEvent: {
            id: string;
            fromStage: components["schemas"]["ApplicationStage"];
            toStage: components["schemas"]["ApplicationStage"];
            note: string;
            /** Format: date-time */
            createdAt: string;
        };
        TrackedApplication: {
            id: string;
            profileId: string;
            schemeId: string;
            schemeSlug: string;
            schemeTitle: components["schemas"]["LocalizedText"];
            stage: components["schemas"]["ApplicationStage"];
            referenceNo?: string;
            /** Format: date */
            appliedOn?: string;
            notes?: string;
            proofPhotoNames?: string[];
            rejectionReason?: string;
            events: components["schemas"]["ApplicationEvent"][];
            /** Format: date-time */
            updatedAt: string;
            trust: components["schemas"]["Trust"];
        };
        CreateApplicationPayload: {
            profileId: string;
            schemeId: string;
            stage: components["schemas"]["ApplicationStage"];
            referenceNo?: string;
            /** Format: date */
            appliedOn?: string;
            notes?: string;
            proofPhotoNames?: string[];
        };
        PatchApplicationPayload: {
            stage?: components["schemas"]["ApplicationStage"];
            referenceNo?: string;
            /** Format: date */
            appliedOn?: string;
            notes?: string;
            rejectionReason?: string;
            proofPhotoNames?: string[];
        };
        ApplicationEventCreate: {
            toStage: components["schemas"]["ApplicationStage"];
            note?: string;
        };
        /** @enum {string} */
        ChecklistStateValue: "HAVE" | "NEED" | "APPLIED";
        UserChecklistState: {
            schemeId: string;
            items: {
                [key: string]: components["schemas"]["ChecklistStateValue"];
            };
            /** Format: date-time */
            updatedAt: string;
            trust: components["schemas"]["Trust"];
        };
        ReminderItem: {
            id: string;
            schemeSlug?: string;
            title: string;
            /** Format: date */
            dueAt: string;
            /** @enum {string} */
            channel: "IN_APP" | "SMS";
            /** @enum {string} */
            status: "PENDING" | "DONE" | "DISMISSED";
        };
        ReminderCreatePayload: {
            schemeSlug?: string;
            title: string;
            /** Format: date */
            dueAt: string;
            /** @enum {string} */
            channel: "IN_APP" | "SMS";
        };
        ConsentRecord: {
            /** @enum {string} */
            purpose: "PROFILE_SYNC" | "REMINDERS_SMS" | "HELPER_ASSISTANCE";
            textVersion: string;
            granted: boolean;
            /** Format: date-time */
            updatedAt: string;
        };
        DataExportResponse: {
            /** Format: date-time */
            exportedAt: string;
            user: components["schemas"]["UserAccount"];
            profiles: components["schemas"]["SavedProfile"][];
            savedSchemes: components["schemas"]["SavedSchemeEntry"][];
            applications: components["schemas"]["TrackedApplication"][];
            reminders: components["schemas"]["ReminderItem"][];
            consents: components["schemas"]["ConsentRecord"][];
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;
