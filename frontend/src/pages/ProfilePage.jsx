import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { APPLE_EASE } from "../components/ui/motionConfig";
import { getProfileFields } from "../components/profile/profileFields";
import {
  getProfileCompletion,
  loadProfileDetails,
  saveProfileDetails,
  validateAndReadAvatarFile,
} from "../components/profile/profileStorage";
import ProfileOverview from "../components/profile/ProfileOverview";
import ProfileEditMode from "../components/profile/ProfileEditMode";
import ProfileFieldModal from "../components/profile/ProfileFieldModal";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isEditMode = searchParams.get("editMode") === "true";
  const fieldParam = searchParams.get("field") || "";

  const userKey = user?._id || user?.id || user?.email;
  const [details, setDetails] = useState({});
  const detailsRef = useRef(details);
  detailsRef.current = details;
  const [activeField, setActiveField] = useState(null);

  useEffect(() => {
    const loaded = loadProfileDetails(userKey);
    detailsRef.current = loaded;
    setDetails(loaded);
  }, [userKey]);

  useEffect(() => {
    if (!isEditMode) {
      setActiveField(null);
      return;
    }
    if (fieldParam && user?.role) {
      const match = getProfileFields(user.role).find(
        (f) => f.key === fieldParam
      );
      if (match) setActiveField(match);
    }
  }, [isEditMode, fieldParam, user?.role]);

  if (!user) return null;

  const completion = getProfileCompletion(user.role, details);

  const handleEnterEditMode = (fieldKey) => {
    if (fieldKey) {
      setSearchParams({ editMode: "true", field: fieldKey });
    } else {
      setSearchParams({ editMode: "true" });
    }
  };

  const handleSaveField = (key, nextValue) => {
    const updated = { ...detailsRef.current };
    if (nextValue) {
      updated[key] = nextValue;
    } else {
      delete updated[key];
    }
    const result = saveProfileDetails(userKey, updated);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    detailsRef.current = updated;
    setDetails(updated);
    setActiveField(null);
    if (fieldParam) {
      setSearchParams({ editMode: "true" }, { replace: true });
    }
  };

  const handleAvatarSelect = async (file) => {
    const readResult = await validateAndReadAvatarFile(file);
    if (!readResult.ok) {
      toast.error(readResult.error);
      return;
    }
    const updated = { ...detailsRef.current, avatarUrl: readResult.dataUrl };
    const saveResult = saveProfileDetails(userKey, updated);
    if (!saveResult.ok) {
      toast.error(saveResult.error);
      return;
    }
    detailsRef.current = updated;
    setDetails(updated);
  };

  const handleAvatarRemove = () => {
    const updated = { ...detailsRef.current };
    delete updated.avatarUrl;
    const saveResult = saveProfileDetails(userKey, updated);
    if (!saveResult.ok) {
      toast.error(saveResult.error);
      return;
    }
    detailsRef.current = updated;
    setDetails(updated);
  };

  const handleDone = () => {
    toast.success("Profile updated");
    setSearchParams({});
  };

  const handleCancel = () => {
    setSearchParams({});
  };

  const handleSignOut = async () => {
    try {
      await logout();
    } finally {
      toast.success("Signed out");
      navigate("/");
    }
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {isEditMode ? (
          <motion.div
            key="edit"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: APPLE_EASE }}
          >
            <ProfileEditMode
              user={user}
              details={details}
              completion={completion}
              onSelectField={setActiveField}
              onAvatarSelect={handleAvatarSelect}
              onAvatarRemove={handleAvatarRemove}
              onCancel={handleCancel}
              onDone={handleDone}
            />
          </motion.div>
        ) : (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: APPLE_EASE }}
          >
            <ProfileOverview
              user={user}
              details={details}
              completion={completion}
              onEnterEditMode={handleEnterEditMode}
              onSignOut={handleSignOut}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <ProfileFieldModal
        field={activeField}
        initialValue={activeField ? details[activeField.key] || "" : ""}
        onClose={() => {
          setActiveField(null);
          if (fieldParam) {
            setSearchParams({ editMode: "true" }, { replace: true });
          }
        }}
        onSave={handleSaveField}
      />
    </>
  );
}
