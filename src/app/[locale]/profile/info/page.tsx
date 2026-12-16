"use client"

import { UploadTile } from "@/components/UploadTile"
import { CenterToast } from "@/components/CenterToast"
import { SelectMenu } from "@/components/ui/select-menu"
import { useState, useEffect } from "react";
import axios from "axios";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input"
import { FlagFR, FlagDZ, FlagGB } from "@/components/Flags";
import { User, Lock, Save, Loader2, Building2, Upload, Check, MapPin } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function ProfileInfoPage() {
  const t = useTranslations("ProfileInfo");
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  // Message de retour après enregistrement (au centre de l'écran, à la place de l'alerte du navigateur)
  const [feedback, setFeedback] = useState<{ ok: boolean; title: string; text: string; wait?: boolean } | null>(null);

  // Wilaya/commune chargées depuis la vraie base (City/Town), comme dans le reste du site :
  // les selects portent de vrais id, envoyés en townId — la source pour les filtres par la suite.
  const [cities, setCities] = useState<Array<{ id: number; nameFr: string }>>([]);
  const [towns, setTowns] = useState<Array<{ id: number; nameFr: string }>>([]);
  const [selectedWilaya, setSelectedWilaya] = useState("");
  const [selectedCommune, setSelectedCommune] = useState("");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    // Champs Société
    companyName: "",
    companyNameAr: "",
    companyNameEn: "",
    commercialRegister: "",
    agreementNumber: "",
    position: "",
    nif: "",
    nis: "",
    agreementExpiryDate: ""
  });

  const [files, setFiles] = useState({
    rcDocument: null as File | null,
    agreementDocument: null as File | null,
    agencyLogo: null as File | null,
    nifDocument: null as File | null,
    nisDocument: null as File | null,
    inapiDocument: null as File | null
  });

  const applyUserData = (userData: any) => {
    setUser(userData);
    setFormData(prev => ({
        ...prev,
        firstName: userData.firstName || "",
        lastName: userData.lastName || "",
        email: userData.email || "",
        phone: userData.phone || "",
        companyName: userData.companyName || "",
        companyNameAr: userData.companyNameAr || "",
        companyNameEn: userData.companyNameEn || "",
        commercialRegister: userData.commercialRegister || "",
        agreementNumber: userData.agreementNumber || "",
        position: userData.position || "",
        nif: userData.nif || "",
        nis: userData.nis || "",
        agreementExpiryDate: userData.agreementExpiryDate ? userData.agreementExpiryDate.substring(0, 10) : ""
    }));
    if (userData.town?.city?.id) setSelectedWilaya(String(userData.town.city.id));
    if (userData.townId) setSelectedCommune(String(userData.townId));
  };

  useEffect(() => {
    // Load user data
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
        // Peinture immédiate depuis le cache local, puis on rafraîchit avec /users/me pour
        // récupérer la wilaya/commune réelles (town.city) même si le cache local est ancien.
        applyUserData(JSON.parse(userStr));
        fetch(`${API_URL}/users/me`, { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => (r.ok ? r.json() : null))
            .then((fresh) => { if (fresh) applyUserData(fresh); })
            .catch(() => {});
        setLoading(false);
    } else {
        // Redirect or show login
        setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch(`${API_URL}/cities`).then((r) => r.json()).then((d) => setCities(Array.isArray(d) ? d : [])).catch(() => setCities([]));
  }, []);

  useEffect(() => {
    if (!selectedWilaya) { setTowns([]); return; }
    fetch(`${API_URL}/cities/${selectedWilaya}/towns`).then((r) => r.json()).then((d) => setTowns(Array.isArray(d) ? d : [])).catch(() => setTowns([]));
  }, [selectedWilaya]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files: selectedFiles } = e.target;
    if (selectedFiles && selectedFiles.length > 0) {
        setFiles(prev => ({ ...prev, [name]: selectedFiles[0] }));
    }
  };

  // Contrôles avant envoi — jusqu'ici ce formulaire n'en avait aucun (ni nom/prénom obligatoires,
  // ni confirmation de mot de passe vérifiée) : un changement pouvait échouer silencieusement ou
  // partir avec un mot de passe mal confirmé (retour client du 17/10/2026).
  const validate = (): string | null => {
    if (!formData.firstName.trim()) return t("firstNameRequired");
    if (!formData.lastName.trim()) return t("lastNameRequired");
    if (formData.newPassword) {
      if (!formData.currentPassword) return t("currentPasswordRequired");
      if (formData.newPassword.length < 6) return t("newPasswordTooShort");
      if (formData.newPassword !== formData.confirmPassword) return t("passwordMismatch");
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setFeedback({ ok: false, title: t("updateErrorTitle"), text: validationError }); return; }
    setSaving(true);

    try {
        const token = localStorage.getItem('token');
        const submitData = new FormData();
        
        // Append text data
        Object.entries(formData).forEach(([key, value]) => {
            if (value) submitData.append(key, value);
        });

        // Noms d'entreprise AR/EN : toujours envoyés (même vides) pour pouvoir les effacer
        submitData.set('companyNameAr', formData.companyNameAr || '');
        submitData.set('companyNameEn', formData.companyNameEn || '');

        // Wilaya/commune : townId réel (City.id/Town.id), utilisé ensuite pour les filtres.
        if (selectedCommune) submitData.append('townId', selectedCommune);

        // Append files if they exist
        if (files.rcDocument) submitData.append('rcDocument', files.rcDocument);
        if (files.agreementDocument) submitData.append('agreementDocument', files.agreementDocument);
        if (files.agencyLogo) submitData.append('agencyLogo', files.agencyLogo);
        if (files.nifDocument) submitData.append('nifDocument', files.nifDocument);
        if (files.nisDocument) submitData.append('nisDocument', files.nisDocument);
        if (files.inapiDocument) submitData.append('inapiDocument', files.inapiDocument);

        // Real API call
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/users/profile`, {
            method: 'PUT',
            headers: { 
                'Authorization': `Bearer ${token}`
            },
            body: submitData,
        });

        if (response.ok) {
            const updatedUser = await response.json();
            
            // Generate full URL for logo if it's a relative path from backend
            if (updatedUser.agencyLogoUrl && !updatedUser.agencyLogoUrl.startsWith('http')) {
                 updatedUser.agencyLogoUrl = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}${updatedUser.agencyLogoUrl}`;
            }

            // Le cache local reprend adminVerified (repassé à false si le profil a changé) : le
            // dépôt d'annonce, qui lit ce cache, bloque donc aussitôt jusqu'à la revalidation.
            localStorage.setItem('user', JSON.stringify({ ...user, ...updatedUser }));
            setUser({ ...user, ...updatedUser });
            setFeedback(updatedUser.pendingRevalidation
                ? { ok: true, title: t("updateSavedTitle"), text: t("updatePendingText"), wait: true }
                : { ok: true, title: t("updateSavedTitle"), text: t("updateSavedText") });

            // Si le mot de passe a été changé, on peut réinitialiser les champs
            if (formData.newPassword) {
                setFormData(prev => ({ ...prev, currentPassword: "", newPassword: "", confirmPassword: "" }));
            }
        } else {
            const text = await response.text().catch(() => "");
            let message = text;
            try { message = JSON.parse(text)?.message || text; } catch { /* texte brut */ }
            setFeedback({ ok: false, title: t("updateErrorTitle"), text: (Array.isArray(message) ? message.join("\n") : message) || t("updateError") });
        }
    } catch (error) {
        console.error(error);
        setFeedback({ ok: false, title: t("updateErrorTitle"), text: t("updateError") });
    } finally {
        setSaving(false);
    }
  };

  if (loading) return <div className="p-10 text-center">{t("loading")}</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
        <CenterToast
            message={feedback?.text}
            title={feedback?.title}
            variant={feedback ? (feedback.ok ? (feedback.wait ? "wait" : "success") : "error") : undefined}
            durationMs={feedback?.wait ? 0 : 6000}
            onClose={() => setFeedback(null)}
        />
        <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <User className="text-[#00BFA6] fill-current" /> {t("title")}
        </h1>
        
        <div className="bg-white dark:bg-white/5 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-white/10">
            <form onSubmit={handleSubmit} className="space-y-8">

                {/* Société Section (en premier) */}
                {user.userType === 'SOCIETE' && (
                    <div>
                        <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white/90 border-b pb-2 flex items-center gap-2">
                            <Building2 className="w-5 h-5 text-gray-400 dark:text-white/40" /> {t("companyInfoTitle")}
                        </h2>

                        {/* Raison sociale : les trois langues sur une même ligne, chacune repérée par son drapeau */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-2">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 dark:text-white/70 flex items-center gap-2">
                                    <FlagFR className="h-4 w-6 shrink-0 rounded-[3px]" /> {t("companyName")}
                                </label>
                                <Input
                                    name="companyName"
                                    value={formData.companyName}
                                    onChange={handleChange}
                                    className="bg-gray-50 dark:bg-transparent border-2 border-gray-200 dark:border-white/10 focus:bg-white focus:ring-0 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white h-[42px]"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 dark:text-white/70 flex items-center gap-2">
                                    <FlagDZ className="h-4 w-6 shrink-0 rounded-[3px]" /> {t("companyNameAr")}
                                </label>
                                <Input
                                    name="companyNameAr"
                                    dir="rtl"
                                    value={formData.companyNameAr}
                                    onChange={handleChange}
                                    className="bg-gray-50 dark:bg-transparent border-2 border-gray-200 dark:border-white/10 focus:bg-white focus:ring-0 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white h-[42px]"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 dark:text-white/70 flex items-center gap-2">
                                    <FlagGB className="h-4 w-6 shrink-0 rounded-[3px]" /> {t("companyNameEn")}
                                </label>
                                <Input
                                    name="companyNameEn"
                                    value={formData.companyNameEn}
                                    onChange={handleChange}
                                    className="bg-gray-50 dark:bg-transparent border-2 border-gray-200 dark:border-white/10 focus:bg-white focus:ring-0 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white h-[42px]"
                                />
                            </div>
                        </div>
                        <p className="text-xs text-gray-400 dark:text-white/40 mb-6">{t("companyNameI18nHint")}</p>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 dark:text-white/70">{t("position")}</label>
                                <Input
                                    name="position"
                                    value={formData.position}
                                    onChange={handleChange}
                                    className="bg-gray-50 dark:bg-transparent border-2 border-gray-200 dark:border-white/10 focus:bg-white focus:ring-0 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white h-[42px]"
                                />
                            </div>
                        </div>

                        {/* Documents : 3 par ligne sur mobile, les 6 sur une seule ligne à partir de lg */}
                        <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 mb-6">
                            <UploadTile
                                label={t("rcLabel")}
                                done={!!(files.rcDocument || user.rcDocumentUrl)}
                                status={files.rcDocument ? files.rcDocument.name : user.rcDocumentUrl ? t("existingDocument") : t("updateFile")}
                                input={{ name: "rcDocument", onChange: handleFileChange, accept: ".pdf,.jpg,.jpeg,.png" }}
                            />
                            <UploadTile
                                label={t("agreementLabel")}
                                done={!!(files.agreementDocument || user.agreementDocumentUrl)}
                                status={files.agreementDocument ? files.agreementDocument.name : user.agreementDocumentUrl ? t("existingDocument") : t("updateFile")}
                                input={{ name: "agreementDocument", onChange: handleFileChange, accept: ".pdf,.jpg,.jpeg,.png" }}
                            />
                            <UploadTile
                                label={t("logoLabel")}
                                done={!!(files.agencyLogo || user.agencyLogoUrl)}
                                status={files.agencyLogo ? files.agencyLogo.name : user.agencyLogoUrl ? t("existingLogo") : t("updateFile")}
                                input={{ name: "agencyLogo", onChange: handleFileChange, accept: ".jpg,.jpeg,.png,.svg,.webp" }}
                            />
                            <UploadTile
                                label={t("nifDocLabel")}
                                done={!!(files.nifDocument || user.nifDocumentUrl)}
                                status={files.nifDocument ? files.nifDocument.name : user.nifDocumentUrl ? t("existingDocument") : t("updateFile")}
                                input={{ name: "nifDocument", onChange: handleFileChange, accept: ".pdf,.jpg,.jpeg,.png" }}
                            />
                            <UploadTile
                                label={t("nisDocLabel")}
                                done={!!(files.nisDocument || user.nisDocumentUrl)}
                                status={files.nisDocument ? files.nisDocument.name : user.nisDocumentUrl ? t("existingDocument") : t("updateFile")}
                                input={{ name: "nisDocument", onChange: handleFileChange, accept: ".pdf,.jpg,.jpeg,.png" }}
                            />
                            <UploadTile
                                label={t("inapiDocLabel")}
                                done={!!(files.inapiDocument || user.inapiDocumentUrl)}
                                status={files.inapiDocument ? files.inapiDocument.name : user.inapiDocumentUrl ? t("existingDocument") : t("updateFile")}
                                input={{ name: "inapiDocument", onChange: handleFileChange, accept: ".pdf,.jpg,.jpeg,.png" }}
                            />
                        </div>
                    </div>
                )}

                {/* Responsable légal pour une société, Informations personnelles pour un particulier (en deuxième) */}
                <div>
                    <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white/90 border-b pb-2 flex items-center gap-2">
                        <User className="w-5 h-5 text-gray-400 dark:text-white/40" /> {user.userType === 'SOCIETE' ? t("legalRepresentativeTitle") : t("personalInfoTitle")}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-white/70">{t("firstName")}</label>
                            <Input
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                className="bg-gray-50 dark:bg-transparent border-2 border-gray-200 dark:border-white/10 focus:bg-white focus:ring-0 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white h-[42px]"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-white/70">{t("lastName")}</label>
                            <Input
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                className="bg-gray-50 dark:bg-transparent border-2 border-gray-200 dark:border-white/10 focus:bg-white focus:ring-0 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white h-[42px]"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-white/70">{t("email")}</label>
                            <Input
                                name="email"
                                value={formData.email}
                                disabled
                                className="bg-gray-100 dark:bg-white/10 border-2 border-gray-200 dark:border-white/10 text-gray-500 dark:text-white/50 cursor-not-allowed font-medium h-[42px]"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-white/70">{t("phone")}</label>
                            <Input
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="bg-gray-50 dark:bg-transparent border-2 border-gray-200 dark:border-white/10 focus:bg-white focus:ring-0 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white h-[42px]"
                            />
                        </div>
                    </div>
                </div>

                {/* Wilaya / Commune (en troisième) — remplace l'ancien champ Adresse en texte libre, sert de base aux filtres */}
                <div>
                    <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white/90 border-b pb-2 flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-gray-400 dark:text-white/40" /> {t("addressSectionTitle")}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-white/70">{t("wilaya")}</label>
                            <SelectMenu
                                value={selectedWilaya}
                                onChange={(e) => { setSelectedWilaya(e.target.value); setSelectedCommune(""); }}
                                className="w-full bg-gray-50 dark:bg-transparent border-2 border-gray-200 dark:border-white/10 focus:bg-white focus:ring-0 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white h-[42px] rounded-md px-3"
                            >
                                <option value="">{t("wilayaPlaceholder")}</option>
                                {cities.map((c) => <option key={c.id} value={c.id}>{c.nameFr}</option>)}
                            </SelectMenu>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-white/70">{t("commune")}</label>
                            <SelectMenu
                                value={selectedCommune}
                                onChange={(e) => setSelectedCommune(e.target.value)}
                                disabled={!selectedWilaya}
                                className="w-full bg-gray-50 dark:bg-transparent border-2 border-gray-200 dark:border-white/10 focus:bg-white focus:ring-0 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white h-[42px] rounded-md px-3 disabled:opacity-60"
                            >
                                <option value="">{t("communePlaceholder")}</option>
                                {towns.map((tw) => <option key={tw.id} value={tw.id}>{tw.nameFr}</option>)}
                            </SelectMenu>
                        </div>
                    </div>
                </div>

                {/* Password Change */}
                <div>
                    <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white/90 border-b pb-2 flex items-center gap-2">
                        <Lock className="w-5 h-5 text-gray-400 dark:text-white/40" /> {t("securityTitle")}
                    </h2>
                    <div className="grid grid-cols-1 gap-6 max-w-md">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-white/70">{t("newPassword")}</label>
                            <Input
                                type="password"
                                name="newPassword"
                                value={formData.newPassword}
                                onChange={handleChange}
                                placeholder={t("newPasswordPlaceholder")}
                                className="bg-gray-50 dark:bg-transparent border-2 border-gray-200 dark:border-white/10 focus:bg-white focus:ring-0 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white h-[42px]"
                            />
                        </div>
                        {formData.newPassword && (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 dark:text-white/70">{t("confirmPassword")}</label>
                                <Input 
                                    type="password"
                                    name="confirmPassword" 
                                    value={formData.confirmPassword} 
                                    onChange={handleChange} 
                                    className="bg-gray-50 dark:bg-transparent border-2 border-gray-200 dark:border-white/10 focus:bg-white focus:ring-0 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white h-[42px]" 
                                />
                            </div>
                        )}
                    </div>
                </div>

                <div className="pt-4 flex justify-end">
                    <Button 
                        type="submit" 
                        disabled={saving}
                        className="bg-[#00BFA6] hover:bg-[#00908A] text-white font-bold py-6 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all min-w-[200px]"
                    >
                        {saving ? (
                            <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> {t("saving")}</>
                        ) : (
                            <><Save className="w-5 h-5 mr-2" /> {t("saveChanges")}</>
                        )}
                    </Button>
                </div>

            </form>
        </div>
    </div>
  );
}
