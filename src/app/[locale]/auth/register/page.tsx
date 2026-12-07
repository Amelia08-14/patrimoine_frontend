"use client"

import { SelectMenu } from "@/components/ui/select-menu"
import { useEffect, useState, type ComponentType } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Link, useRouter } from "@/i18n/navigation"
import { Lock, Mail, Phone, Building2, User, Building, Hotel, PartyPopper, Warehouse, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const numberFromForm = z.preprocess((v) => {
  if (v === "" || v === null || v === undefined) return undefined
  if (typeof v === "number" && Number.isNaN(v)) return undefined
  return v
}, z.number().optional())

type ActivityFamilyId = "IMMOBILIER" | "HOTELLERIE" | "EVENEMENTIEL" | "ENTREPOSAGE"

const ACTIVITY_FAMILIES: Array<{
  id: ActivityFamilyId
  image: string
  icon: ComponentType<{ size?: number; strokeWidth?: number; className?: string }>
  accent: string
  items: Array<{ id: string }>
}> = [
  {
    id: "IMMOBILIER",
    image: "/immobilier.jpg",
    icon: Building,
    accent: "text-[#00BFA6]",
    items: [
      { id: "AGENCE_IMMOBILIERE" },
      { id: "PROMOTEUR_IMMOBILIER" },
      { id: "ADMINISTRATEUR_BIENS" },
      { id: "AUTRES_PROFESSIONNELS" },
    ],
  },
  {
    id: "HOTELLERIE",
    image: "/hotel.jpg",
    icon: Hotel,
    accent: "text-orange-500",
    items: [
      { id: "HOTEL" },
      { id: "COMPLEXE_TOURISTIQUE" },
      { id: "VILLAGE_VACANCES" },
      { id: "APPART_HOTEL" },
      { id: "RESIDENCE_HOTELIERE" },
      { id: "MOTEL" },
      { id: "RELAIS_ROUTIER" },
      { id: "CAMPING_TOURISTIQUE" },
      { id: "AUTRES_STRUCTURES" },
    ],
  },
  {
    id: "EVENEMENTIEL",
    image: "/event.jpg",
    icon: PartyPopper,
    accent: "text-red-500",
    items: [
      { id: "SALLE_DES_FETES" },
      { id: "SALLES_DINATOIRES" },
      { id: "SALLE_FORMATION" },
      { id: "SALLE_CONFERENCE" },
      { id: "AUTRES_EVENEMENTIEL" },
    ],
  },
  {
    id: "ENTREPOSAGE",
    image: "/stockage.jpg",
    icon: Warehouse,
    accent: "text-slate-600",
    items: [
      { id: "ENTREPOSAGE_FRIGORIFIQUE" },
      { id: "ENTREPOSAGE_NON_FRIGORIFIQUE" },
      { id: "AUTRES_ENTREPOSAGE_STOCKAGE" },
    ],
  },
]

export default function RegisterPage() {
  const t = useTranslations("Auth.register")
  const tActivities = useTranslations("RegisterActivities")
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [userType, setUserType] = useState<"PARTICULIER" | "SOCIETE">("PARTICULIER")
  const [activityFamily, setActivityFamily] = useState<ActivityFamilyId | null>(null)
  const [cities, setCities] = useState<Array<{ id: number; nameFr?: string; name?: string }>>([])
  const [towns, setTowns] = useState<Array<{ id: number; nameFr?: string; name?: string }>>([])
  const [isLoadingCities, setIsLoadingCities] = useState(false)
  const [isLoadingTowns, setIsLoadingTowns] = useState(false)

  // Âge minimum légal — même calcul que /profile/complete (différence en années entières, pas une
  // simple soustraction d'années qui accepterait quelqu'un dont l'anniversaire n'est pas encore
  // passé cette année) ; demandé explicitement dès l'inscription, pas seulement à la complétion de
  // profil (retour client du 17/10/2026 : "création compte particulier manque Age").
  const MINIMUM_AGE = 18
  const getAge = (isoDate: string): number => {
    const dob = new Date(isoDate)
    const now = new Date()
    let age = now.getFullYear() - dob.getFullYear()
    const hasHadBirthdayThisYear = now.getMonth() > dob.getMonth() || (now.getMonth() === dob.getMonth() && now.getDate() >= dob.getDate())
    if (!hasHadBirthdayThisYear) age -= 1
    return age
  }

  const registerSchema = z.object({
    userType: z.enum(["PARTICULIER", "SOCIETE"]),
    email: z.string().email(t("invalidEmail")),
    password: z.string().min(6, t("passwordTooShort")),
    confirmPassword: z.string(),
    phone: z.string().min(9, t("invalidPhone")),

    // Particulier
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    dateOfBirth: z.string().optional(),

    // Société
    companyName: z.string().optional(),
    activityType: z.string().optional(),
    position: z.enum(["GERANT", "SERVICE_COMMERCIAL"]).optional(),
    cityCode: numberFromForm,
    townCode: numberFromForm,
  }).superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: t("passwordMismatch"), path: ["confirmPassword"] });
    }
    if (data.userType === "PARTICULIER") {
      if (!data.firstName) ctx.addIssue({ code: z.ZodIssueCode.custom, message: t("firstNameRequired"), path: ["firstName"] });
      if (!data.lastName) ctx.addIssue({ code: z.ZodIssueCode.custom, message: t("lastNameRequired"), path: ["lastName"] });
      if (!data.dateOfBirth) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: t("dobRequired"), path: ["dateOfBirth"] });
      } else if (getAge(data.dateOfBirth) < MINIMUM_AGE) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: t("dobMinimumAge", { age: MINIMUM_AGE }), path: ["dateOfBirth"] });
      }
    }
    if (data.userType === "SOCIETE") {
      if (!data.companyName) ctx.addIssue({ code: z.ZodIssueCode.custom, message: t("companyNameRequired"), path: ["companyName"] });
      if (!data.activityType) ctx.addIssue({ code: z.ZodIssueCode.custom, message: t("activityTypeRequired"), path: ["activityType"] });
      if (!data.position) ctx.addIssue({ code: z.ZodIssueCode.custom, message: t("companyRoleRequired"), path: ["position"] });
      if (!data.cityCode) ctx.addIssue({ code: z.ZodIssueCode.custom, message: t("wilayaRequired"), path: ["cityCode"] });
      if (!data.townCode) ctx.addIssue({ code: z.ZodIssueCode.custom, message: t("communeRequired"), path: ["townCode"] });
    }
  });

  type RegisterFormInput = z.input<typeof registerSchema>
  type RegisterFormOutput = z.output<typeof registerSchema>

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<RegisterFormInput, any, RegisterFormOutput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      userType: "PARTICULIER"
    }
  })

  const selectedActivity = watch("activityType")
  const selectedCityCode = watch("cityCode") as unknown as number | undefined

  const selectedFamily = activityFamily ? ACTIVITY_FAMILIES.find(f => f.id === activityFamily) : null

  useEffect(() => {
    if (userType === "SOCIETE" && !activityFamily) {
      setActivityFamily(ACTIVITY_FAMILIES[0].id)
    }
    if (userType === "PARTICULIER") {
      setActivityFamily(null)
      setValue("activityType", undefined)
      setValue("companyName", undefined)
      setValue("position", undefined)
      setValue("cityCode", undefined)
      setValue("townCode", undefined)
    }
  }, [activityFamily, setValue, userType])

  // Wilayas/communes chargées depuis la vraie base (mêmes endpoints que l'admin) : les ids
  // envoyés au serveur sont ainsi de vrais City.id/Town.id, pas des codes d'un jeu de données
  // statique séparé — ce qui garantissait auparavant un townId jamais résolu côté serveur.
  useEffect(() => {
    const fetchCities = async () => {
      setIsLoadingCities(true)
      try {
        const res = await fetch(`${API_URL}/cities`)
        const data = await res.json()
        setCities(Array.isArray(data) ? data : [])
      } catch {
        setCities([])
      } finally {
        setIsLoadingCities(false)
      }
    }
    fetchCities()
  }, [])

  useEffect(() => {
    const fetchTowns = async () => {
      if (!selectedCityCode) {
        setTowns([])
        setValue("townCode", undefined)
        return
      }
      setIsLoadingTowns(true)
      try {
        const res = await fetch(`${API_URL}/cities/${selectedCityCode}/towns`)
        const data = await res.json()
        setTowns(Array.isArray(data) ? data : [])
      } catch {
        setTowns([])
      } finally {
        setIsLoadingTowns(false)
      }
    }
    fetchTowns()
  }, [selectedCityCode, setValue])

  const onSubmit = async (data: RegisterFormOutput) => {
    setIsLoading(true)
    try {
      const { confirmPassword, cityCode, townCode, ...rest } = data
      // Clean up data based on type
      const payload = {
        ...rest,
        userType, // Ensure userType is set from state if needed, or form data
        // townCode est le vrai Town.id (sélectionné parmi les communes chargées depuis /cities/:id/towns) :
        // c'est le champ que le serveur lit réellement (townId), cityCode ne sert qu'au filtrage local.
        ...(userType === "SOCIETE" && townCode ? { townId: townCode } : {}),
        // Remove undefined fields to avoid sending empty strings
        ...(userType === "PARTICULIER" ? {
          companyName: undefined,
          activityType: undefined,
          position: undefined,
        } : {
          firstName: undefined,
          lastName: undefined,
          dateOfBirth: undefined,
        })
      }

      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        // Message dédié pour le professionnel : rappel explicite qu'il devra valider son profil
        // avec ses documents juridiques (RC, agrément, NIF/NIS) avant de pouvoir déposer une
        // annonce — en plus du blocage déjà en place au moment du dépôt (retour client du
        // 17/10/2026 : "créer un message de suite validation profil avec les documents juridiques").
        // Après l'inscription, on quitte le formulaire pour la page de connexion, qui affiche un
        // encadré demandant d'activer le compte via le lien reçu par email (demande du 07/12/2026 :
        // l'utilisateur restait sur la page d'inscription). L'email est passé par sessionStorage
        // (pas dans l'URL) pour pré-remplir le champ et l'afficher dans le message.
        try {
          sessionStorage.setItem("registeredEmail", data.email.trim().toLowerCase())
        } catch {}
        router.push(`/auth/login?inscription=${userType === "SOCIETE" ? "pro" : "particulier"}`)
        return
      } else {
        const errorData = await response.json()
        if (response.status === 409) {
          alert(t("emailAlreadyUsed"))
        } else {
          alert(t("genericError", { message: errorData.message }))
        }
      }
    } catch (error) {
      alert(t("catchError"))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex bg-white dark:bg-transparent">
      
      {/* Left Side - Visual (Full height, 45% width) */}
      <div className="hidden lg:flex w-[45%] relative overflow-hidden transition-all duration-700 ease-in-out">
         {/* Dynamic Background Image */}
         <div 
            className="absolute inset-0 bg-cover bg-center transition-all duration-700 transform scale-105"
            style={{ 
              backgroundImage: userType === 'PARTICULIER'
                ? "url('/particulier.jpg')"
                : `url('${selectedFamily?.image || "/société.jpg"}')`,
            }}
         />
         
         {/* Overlay with Brand Color */}
         <div className="absolute inset-0 bg-[#003B4A]/60 backdrop-blur-[2px] transition-colors duration-700"></div>

         {/* Decorative Elements */}
         <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none overflow-hidden">
            <div className={cn(
              "absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full blur-[120px] transition-all duration-1000",
              userType === 'PARTICULIER' ? "bg-[#00BFA6]" : "bg-blue-600"
            )}></div>
            <div className={cn(
              "absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full blur-[120px] transition-all duration-1000",
              userType === 'PARTICULIER' ? "bg-[#00BFA6]" : "bg-purple-600"
            )}></div>
         </div>

         {/* Content Container */}
         <div className="relative z-10 flex flex-col justify-between w-full p-12 h-full">
           <div>
             
             <div className="space-y-6 mt-20">
                <div className={cn(
                  "inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold backdrop-blur-md border border-white/10 transition-all duration-500",
                  userType === 'PARTICULIER' ? "bg-[#00BFA6]/20 text-[#00BFA6]" : "bg-blue-500/20 text-blue-400"
                )}>
                  {userType === 'PARTICULIER' ? <User size={16} /> : <Building2 size={16} />}
                  {userType === 'PARTICULIER' ? t("particulierSpaceBadge") : (selectedFamily ? tActivities(`families.${selectedFamily.id}`) : t("professionalSpaceBadge"))}
                </div>

                <h1 className="text-5xl font-bold text-white leading-tight">
                  {userType === 'PARTICULIER'
                    ? t.rich("heroParticulier", { hl: (chunks) => <span className="text-[#00BFA6]">{chunks}</span> })
                    : t.rich("heroSociete", { hl: (chunks) => <span className="text-blue-400">{chunks}</span> })
                  }
                </h1>

                <p className="text-gray-300 text-lg leading-relaxed max-w-md">
                  {userType === 'PARTICULIER'
                    ? t("particulierDescription")
                    : t("societeDescription")
                  }
                </p>
             </div>
           </div>

           {/* Big Icon Representation */}
           <div className="flex justify-center items-center flex-1 opacity-10">
              {(() => {
                const FamilyIcon = selectedFamily?.icon
                if (userType === "PARTICULIER") {
                  return <User className="w-64 h-64 text-white transform rotate-[-12deg]" />
                }
                if (FamilyIcon) {
                  return <FamilyIcon className="w-64 h-64 text-white transform rotate-[12deg]" />
                }
                return <Building2 className="w-64 h-64 text-white transform rotate-[12deg]" />
              })()}
           </div>

           <div className="text-sm text-gray-400 font-medium">
             © {new Date().getFullYear()} Patrimoine Immobilier.
           </div>
         </div>
      </div>

      {/* Right Side - Form (Full height, 55% width, Scrollable) */}
      <div className="flex-1 flex flex-col justify-center items-center p-4 sm:p-8 lg:p-12 overflow-y-auto bg-white dark:bg-white/5">
        <div className="w-full max-w-2xl space-y-6 sm:space-y-8 pb-16 md:pb-0">

          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{t("title")}</h2>
            <p className="mt-2 text-gray-500 dark:text-white/50">
              {t("subtitle")}
            </p>
          </div>

          {/* Type de compte */}
          <div className="flex justify-center gap-6 sm:gap-16">
            <button
              type="button"
              onClick={() => { setUserType("PARTICULIER"); setValue("userType", "PARTICULIER"); }}
              className="flex flex-col items-center gap-3 cursor-pointer group"
            >
              <div className={cn(
                "w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center transition-all duration-300 border-4 relative",
                userType === "PARTICULIER"
                  ? "bg-white dark:bg-white/5 border-[#00BFA6] shadow-[0_8px_16px_rgba(0,191,166,0.25)] -translate-y-0.5"
                  : "bg-white dark:bg-white/5 border-gray-100 dark:border-white/10 shadow-[0_8px_16px_rgba(0,0,0,0.05)] group-hover:border-[#00BFA6]/30 group-hover:-translate-y-0.5"
              )}>
                <div className={cn(
                  "w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-colors duration-300",
                  userType === "PARTICULIER"
                    ? "bg-[#00BFA6] text-white"
                    : "bg-gray-50 dark:bg-transparent text-gray-400 dark:text-white/40 group-hover:bg-[#00BFA6]/10 group-hover:text-[#00BFA6]"
                )}>
                  <User className="h-6 w-6 sm:h-7 sm:w-7" />
                </div>
              </div>
              <div className="text-center">
                <span className={cn(
                  "block text-sm font-extrabold transition-colors",
                  userType === "PARTICULIER" ? "text-[#00BFA6]" : "text-gray-500 dark:text-white/50 group-hover:text-[#00BFA6]"
                )}>
                  {t("particulierLabel")}
                </span>
                <span className="text-[10px] text-gray-400 dark:text-white/40 font-medium">{t("particulierHint")}</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => { setUserType("SOCIETE"); setValue("userType", "SOCIETE"); }}
              className="flex flex-col items-center gap-3 cursor-pointer group"
            >
              <div className={cn(
                "w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center transition-all duration-300 border-4 relative",
                userType === "SOCIETE"
                  ? "bg-white dark:bg-white/5 border-[#00BFA6] shadow-[0_8px_16px_rgba(0,191,166,0.25)] -translate-y-0.5"
                  : "bg-white dark:bg-white/5 border-gray-100 dark:border-white/10 shadow-[0_8px_16px_rgba(0,0,0,0.05)] group-hover:border-[#00BFA6]/30 group-hover:-translate-y-0.5"
              )}>
                <div className={cn(
                  "w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-colors duration-300",
                  userType === "SOCIETE"
                    ? "bg-[#00BFA6] text-white"
                    : "bg-gray-50 dark:bg-transparent text-gray-400 dark:text-white/40 group-hover:bg-[#00BFA6]/10 group-hover:text-[#00BFA6]"
                )}>
                  <Building2 className="h-6 w-6 sm:h-7 sm:w-7" />
                </div>
              </div>
              <div className="text-center">
                <span className={cn(
                  "block text-sm font-extrabold transition-colors",
                  userType === "SOCIETE" ? "text-[#00BFA6]" : "text-gray-500 dark:text-white/50 group-hover:text-[#00BFA6]"
                )}>
                  {t("societeLabel")}
                </span>
                <span className="text-[10px] text-gray-400 dark:text-white/40 font-medium">{t("societeHint")}</span>
              </div>
            </button>
          </div>

          <div className="h-px bg-gray-100 dark:bg-white/10"></div>
          
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            
            {/* --- FORMULAIRE PARTICULIER --- */}
            {userType === "PARTICULIER" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <input
                    {...register("firstName")}
                    className="w-full px-4 py-3.5 bg-gray-50 dark:bg-transparent border border-gray-200 dark:border-white/10 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#00BFA6]/20 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white placeholder:text-gray-500"
                    placeholder={t("firstNamePlaceholder")}
                  />
                  {errors.firstName && <p className="text-red-500 text-xs pl-1">{errors.firstName.message}</p>}
                </div>
                <div className="space-y-1">
                  <input
                    {...register("lastName")}
                    className="w-full px-4 py-3.5 bg-gray-50 dark:bg-transparent border border-gray-200 dark:border-white/10 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#00BFA6]/20 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white placeholder:text-gray-500"
                    placeholder={t("lastNamePlaceholder")}
                  />
                  {errors.lastName && <p className="text-red-500 text-xs pl-1">{errors.lastName.message}</p>}
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-gray-500 dark:text-white/50 pl-1">{t("dobLabel")}</label>
                  <input
                    type="date"
                    {...register("dateOfBirth")}
                    className="w-full px-4 py-3.5 bg-gray-50 dark:bg-transparent border border-gray-200 dark:border-white/10 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#00BFA6]/20 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-white/40 pl-1">{t("dobAgeNotice")}</p>
                  {errors.dateOfBirth && <p className="text-red-500 text-xs pl-1">{errors.dateOfBirth.message}</p>}
                </div>
              </div>
            )}

            {/* --- FORMULAIRE SOCIETE --- */}
            {userType === "SOCIETE" && (
              <div className="space-y-6">
                 <div className="space-y-3">
                    {/* Les 4 familles d'activité sur une seule ligne, chacune illustrée par une
                        photo représentative de ses sous-catégories (au lieu d'une simple icône
                        dans un cercle) — demande client du 15/10/2026. */}
                    <div className="grid grid-cols-4 gap-2 sm:gap-3">
                      {ACTIVITY_FAMILIES.map((family) => {
                        const Icon = family.icon
                        const isActive = activityFamily === family.id
                        return (
                          <button
                            key={family.id}
                            type="button"
                            onClick={() => {
                              setActivityFamily(family.id)
                              setValue("activityType", undefined)
                            }}
                            className="group relative flex flex-col items-center gap-2 cursor-pointer"
                          >
                            <div
                              className={cn(
                                "relative w-full aspect-square rounded-2xl overflow-hidden border-4 transition-all duration-200",
                                isActive
                                  ? "border-[#00BFA6] shadow-[0_8px_16px_rgba(0,191,166,0.25)] -translate-y-0.5"
                                  : "border-transparent shadow-[0_8px_16px_rgba(0,0,0,0.08)] group-hover:border-[#00BFA6]/40 group-hover:-translate-y-0.5"
                              )}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={family.image}
                                alt=""
                                className={cn(
                                  "absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105",
                                  !isActive && "grayscale-[35%] opacity-80 group-hover:opacity-100 group-hover:grayscale-0"
                                )}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                              <div
                                className={cn(
                                  "absolute top-1.5 start-1.5 sm:top-2 sm:start-2 flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full transition-colors duration-200",
                                  isActive ? "bg-[#00BFA6] text-white" : "bg-white/90 text-gray-600 backdrop-blur-sm"
                                )}
                              >
                                <Icon size={14} strokeWidth={2.5} className="sm:hidden" />
                                <Icon size={16} strokeWidth={2.5} className="hidden sm:block" />
                              </div>
                            </div>
                            <span
                              className={cn(
                                "text-[9px] sm:text-[10px] font-extrabold text-center leading-snug transition-colors whitespace-pre-line",
                                isActive ? "text-[#00BFA6]" : "text-gray-600 dark:text-white/60 group-hover:text-[#00BFA6]"
                              )}
                            >
                              {tActivities(`families.${family.id}`)}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {selectedFamily && (
                    <div className="space-y-3">
                      <div className="h-px bg-gray-100 dark:bg-white/10"></div>
                      <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
                        {selectedFamily.items.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setValue("activityType", item.id)}
                            className={cn(
                              "whitespace-nowrap border px-3 py-2 rounded-full text-xs font-bold text-center transition-all duration-200 flex items-center justify-center min-h-[40px]",
                              selectedActivity === item.id
                                ? "bg-[#E6F8F6] border-[#00BFA6] text-[#003B4A] ring-1 ring-[#00BFA6]"
                                : "border-[#00BFA6]/35 text-gray-700 dark:text-white/70 bg-white dark:bg-white/5 hover:bg-gray-50 hover:border-[#00BFA6]"
                            )}
                          >
                            {tActivities(`items.${item.id}`)}
                          </button>
                        ))}
                      </div>
                      {errors.activityType && <p className="text-red-500 text-xs pl-1">{errors.activityType.message}</p>}
                    </div>
                  )}

                 <div className="space-y-1">
                   <input
                      {...register("companyName")}
                      className="w-full px-4 py-3.5 bg-gray-50 dark:bg-transparent border border-gray-200 dark:border-white/10 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#00BFA6]/20 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white placeholder:text-gray-500"
                      placeholder={t("companyNamePlaceholder")}
                   />
                   {errors.companyName && <p className="text-red-500 text-xs pl-1">{errors.companyName.message}</p>}
                 </div>

                 <fieldset className="space-y-3">
                   <legend className="text-sm font-bold text-[#003B4A]">{t("companyRoleQuestion")}</legend>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                     {(["GERANT", "SERVICE_COMMERCIAL"] as const).map((role) => (
                       <label key={role} className={cn(
                         "flex items-center gap-3 rounded-xl border-2 px-4 py-3 cursor-pointer transition-all",
                         watch("position") === role
                           ? "border-[#00BFA6] bg-[#E6F8F6] text-[#003B4A]"
                           : "border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-transparent text-gray-700 dark:text-white/70 hover:border-[#00BFA6]/50"
                       )}>
                         <input type="radio" value={role} {...register("position")} className="h-4 w-4 accent-[#00BFA6]" />
                         <span className="text-sm font-bold">
                           {t(role === "GERANT" ? "companyRoleManager" : "companyRoleSales")}
                         </span>
                       </label>
                     ))}
                   </div>
                   {errors.position && <p className="text-red-500 text-xs pl-1">{errors.position.message}</p>}
                 </fieldset>

                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <div className="space-y-1">
                     <div className="relative">
                       <SelectMenu
                         {...register("cityCode", { valueAsNumber: true })}
                         className="w-full px-4 py-3.5 bg-gray-50 dark:bg-transparent border border-gray-200 dark:border-white/10 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#00BFA6]/20 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white"
                         disabled={isLoadingCities}
                       >
                         <option value="">{t("wilayaPlaceholder")}</option>
                         {cities.map((c) => (
                           <option key={c.id} value={c.id}>
                             {c.nameFr || c.name || `Wilaya ${c.id}`}
                           </option>
                         ))}
                       </SelectMenu>
                       {isLoadingCities && (
                         <div className="absolute inset-y-0 right-3 flex items-center">
                           <Loader2 className="h-4 w-4 animate-spin text-gray-400 dark:text-white/40" />
                         </div>
                       )}
                     </div>
                     {errors.cityCode && <p className="text-red-500 text-xs pl-1">{errors.cityCode.message as any}</p>}
                   </div>

                   <div className="space-y-1">
                     <div className="relative">
                       <SelectMenu
                         {...register("townCode", { valueAsNumber: true })}
                         className="w-full px-4 py-3.5 bg-gray-50 dark:bg-transparent border border-gray-200 dark:border-white/10 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#00BFA6]/20 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white"
                         disabled={!selectedCityCode || isLoadingTowns}
                       >
                         <option value="">{t("communePlaceholder")}</option>
                         {towns.map((t) => (
                           <option key={t.id} value={t.id}>
                             {t.nameFr || t.name || `Commune ${t.id}`}
                           </option>
                         ))}
                       </SelectMenu>
                       {isLoadingTowns && (
                         <div className="absolute inset-y-0 right-3 flex items-center">
                           <Loader2 className="h-4 w-4 animate-spin text-gray-400 dark:text-white/40" />
                         </div>
                       )}
                     </div>
                     {errors.townCode && <p className="text-red-500 text-xs pl-1">{errors.townCode.message as any}</p>}
                   </div>
                 </div>
              </div>
            )}

            {/* --- CHAMPS COMMUNS --- */}
            <div className="space-y-4">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-[#00BFA6]">
                  <Mail className="h-5 w-5 text-gray-400 dark:text-white/40 group-focus-within:text-[#00BFA6]" />
                </div>
                <input
                  {...register("email")}
                  type="email"
                  className="w-full pl-12 px-4 py-3.5 bg-gray-50 dark:bg-transparent border border-gray-200 dark:border-white/10 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#00BFA6]/20 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white placeholder:text-gray-500"
                  placeholder={t("emailPlaceholder")}
                />
              </div>
              {errors.email && <p className="text-red-500 text-xs pl-1">{errors.email.message}</p>}

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-gray-400 dark:text-white/40 group-focus-within:text-[#00BFA6]" />
                </div>
                <input
                  {...register("phone")}
                  type="tel"
                  className="w-full pl-12 px-4 py-3.5 bg-gray-50 dark:bg-transparent border border-gray-200 dark:border-white/10 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#00BFA6]/20 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white placeholder:text-gray-500"
                  placeholder={t("phonePlaceholder")}
                />
              </div>
              {errors.phone && <p className="text-red-500 text-xs pl-1">{errors.phone.message}</p>}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400 dark:text-white/40 group-focus-within:text-[#00BFA6]" />
                    </div>
                    <input
                      {...register("password")}
                      type="password"
                      className="w-full pl-12 px-4 py-3.5 bg-gray-50 dark:bg-transparent border border-gray-200 dark:border-white/10 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#00BFA6]/20 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white placeholder:text-gray-500"
                      placeholder={t("passwordPlaceholder")}
                    />
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400 dark:text-white/40 group-focus-within:text-[#00BFA6]" />
                    </div>
                    <input
                      {...register("confirmPassword")}
                      type="password"
                      className="w-full pl-12 px-4 py-3.5 bg-gray-50 dark:bg-transparent border border-gray-200 dark:border-white/10 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#00BFA6]/20 focus:border-[#00BFA6] outline-none transition-all font-medium text-gray-900 dark:text-white placeholder:text-gray-500"
                      placeholder={t("confirmPasswordPlaceholder")}
                    />
                  </div>
              </div>
              {(errors.password || errors.confirmPassword) && (
                  <p className="text-red-500 text-xs pl-1">
                      {errors.password?.message || errors.confirmPassword?.message}
                  </p>
              )}
            </div>

            <div className="pt-4">
              <Button type="submit" disabled={isLoading} className="w-full py-4 h-auto rounded-xl bg-[#00BFA6] hover:bg-[#00908A] text-white font-bold text-lg shadow-lg shadow-[#00BFA6]/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0">
                {isLoading ? t("submitting") : t("submit")}
              </Button>
            </div>
          </form>

          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-white/50">
              {t("alreadyAccount")}{' '}
              <Link href="/auth/login" className="font-bold text-[#003B4A] hover:text-[#00BFA6] transition-colors">
                {t("login")}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
