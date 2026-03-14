"use client";

import { useState } from "react";
import { updateHIPAAConsentAction } from "../../actions/profile.actions";
import HIPAAConsentModal from "./HIPAAConsentModal";
import { useUser } from "./UserContext";

export default function HipaaGate() {
  const { profile, isLoading, refetchProfile } = useUser();
  const [submitting, setSubmitting] = useState(false);

  if (isLoading || !profile) return null;
  if (profile.hipaa_consent) return null;

  return (
    <HIPAAConsentModal
      onAccept={async () => {
        if (submitting) return;
        setSubmitting(true);
        await updateHIPAAConsentAction();
        await refetchProfile();
        setSubmitting(false);
      }}
    />
  );
}
