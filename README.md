# StrideBanking — Layer Quickstart

Full-stack **One-Click Onboarding (Layer)** reference application inspired by `plaid/layer-quickstart` and powered by StrideBanking (`/v1/layer/*`).

## Onboarding Flow
1. **`PhoneInputStep`**: Checks Layer Passport eligibility (`POST /v1/layer/sessions/check`).
2. **`BirthdayInputStep` (Extended Autofill)**: Fallback when phone is not in Layer.
3. **`DefaultSignUpForm`**: Traditional sign-up fallback when neither Layer nor Extended Autofill is eligible.
4. **OTP Verification & Data Retrieval**: Calls `POST /v1/layer/sessions/{id}/verify-and-get` and displays identity + linked bank info in `SuccessDisplay` alongside `DebugCard`.

## Run
```bash
cd StrideBanking/layer-quickstart
cp .env.example .env
npm install
npm run server    # Terminal 1 (http://localhost:5004)
npm run client    # Terminal 2 (http://localhost:5173)
```

### CLI Smoke Test (Optional)
```bash
npm start
```
