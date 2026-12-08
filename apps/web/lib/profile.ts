/**
 * The member's profile as a form edits it: asked at onboarding (two steps)
 * and editable later on Update Profil, with the same fields and rules.
 *
 * `username` is the member's unique public handle, Domisili is
 * `province` + `regency`, the occupation is a row of the API's
 * `occupations` table (see `Occupation`), `jobLevel` is one of
 * `JOB_LEVEL_OPTIONS`, and `workExperience` is a number of years.
 *
 * These are the form's values, all strings. `toPayload` turns them into
 * what the API (`POST /onboarding`, `PUT /profile`) expects.
 */
export type ProfileValues = {
  // Step 1: data profil
  name: string
  /** Unique public handle, without "@". See `normalizeUsername`. */
  username: string
  /** ID of the chosen `Occupation`, as a string because it is a <select> value. */
  occupationId: string
  /** A `JobLevel` value, or "" until one is picked. */
  jobLevel: string
  institution: string
  /** Years of experience, kept as a string so an empty input is just "". */
  workExperience: string
  /** Year the member joined the community, kept as a string for the input. */
  joinedYear: string
  province: string
  regency: string
  bio: string
  /** Technical or domain skills, stored as an array of tags. */
  skills: string[]
  // Step 2: sosial media. Handle only, no "@" and no full URL.
  instagram: string
  github: string
  linkedin: string
}

export type ProfileField = keyof ProfileValues

export type ProfileErrors = Partial<Record<ProfileField, string>>

/** What the field groups (`ProfileFields`, `SocialFields`) receive from their form. */
export type ProfileFieldsProps = {
  values: ProfileValues
  errors: ProfileErrors
  onChange: <K extends ProfileField>(field: K, value: ProfileValues[K]) => void
}

export const emptyProfileValues: ProfileValues = {
  name: "",
  username: "",
  occupationId: "",
  jobLevel: "",
  institution: "",
  workExperience: "",
  joinedYear: String(new Date().getFullYear()),
  province: "",
  regency: "",
  bio: "",
  skills: [],
  instagram: "",
  github: "",
  linkedin: "",
}

/** One option of the "Pekerjaan" dropdown, as returned by `GET /onboarding/occupations`. */
export type Occupation = {
  id: number
  name: string
}

/**
 * Options of the "Level Pekerjaan" dropdown. `value` is what the API stores
 * (`job_level` enum in `apps/api/src/db/profile-schema.ts`), `label` what the
 * member sees. Fresh graduates pick Junior.
 */
export const JOB_LEVEL_OPTIONS = [
  { value: "junior", label: "Junior / Freshgraduate" },
  { value: "medior", label: "Medior" },
  { value: "senior", label: "Senior" },
] as const

export type JobLevel = (typeof JOB_LEVEL_OPTIONS)[number]["value"]

export function isJobLevel(value: string): value is JobLevel {
  return JOB_LEVEL_OPTIONS.some((option) => option.value === value)
}

/** Display label of a stored level, or "" when none is set. */
export function jobLevelLabel(value: string) {
  return JOB_LEVEL_OPTIONS.find((option) => option.value === value)?.label ?? ""
}

/**
 * One province and its kota/kabupaten, as returned by
 * `GET /onboarding/regions` (built from
 * `apps/api/storage/files/data/daftar_wilayah_by_provinsi.json`). Feeds the
 * "Provinsi" and "Kota/Kabupaten" dropdowns.
 */
export type Region = {
  province: string
  regencies: string[]
}

/**
 * The values with `province` and `regency` kept only when they are in
 * `regions`. A profile saved before the dropdowns holds free text there
 * ("Pasuruan"), and a <select> cannot show a value it has no option for: it
 * would display the first option while the form still held the old text. So
 * a stored value that is not on the list is emptied and the member picks it
 * again. A match ignores case and gives back the list's spelling.
 */
export function withKnownRegion(
  values: ProfileValues,
  regions: readonly Region[]
): ProfileValues {
  const same = (a: string, b: string) =>
    a.trim().toLowerCase() === b.trim().toLowerCase()
  const region = regions.find((item) => same(item.province, values.province))
  if (!region) return { ...values, province: "", regency: "" }
  const regency = region.regencies.find((item) => same(item, values.regency))
  return { ...values, province: region.province, regency: regency ?? "" }
}

/** Highest number of years accepted for "Pengalaman Kerja". */
export const MAX_WORK_EXPERIENCE_YEARS = 60

/** Accepted year range for "Tahun Masuk". */
export const MIN_JOINED_YEAR = 1900
export const MAX_JOINED_YEAR = 2100

/** Limits for "Skills" tags. Mirror `CompleteOnboardingSchema` in the API. */
export const MAX_SKILLS = 20
export const MAX_SKILL_LENGTH = 50

export const profileFields = [
  "name",
  "username",
  "occupationId",
  "jobLevel",
  "institution",
  "workExperience",
  "joinedYear",
  "province",
  "regency",
  "bio",
  "skills",
] as const satisfies readonly ProfileField[]

const socialFields = [
  "instagram",
  "github",
  "linkedin",
] as const satisfies readonly ProfileField[]

const REQUIRED: Partial<Record<ProfileField, string>> = {
  name: "Nama wajib diisi.",
  username: "Username wajib diisi.",
  occupationId: "Pekerjaan wajib diisi.",
  jobLevel: "Level pekerjaan wajib dipilih.",
  province: "Provinsi wajib diisi.",
  regency: "Kota/Kabupaten wajib diisi.",
}

/** Shortest and longest username accepted. */
export const MIN_USERNAME_LENGTH = 3
export const MAX_USERNAME_LENGTH = 30

/**
 * Max length for the text fields. `workExperience` is a number, validated
 * separately in `validateWorkExperience`.
 */
export const MAX_LENGTH: Partial<Record<ProfileField, number>> = {
  name: 80,
  username: MAX_USERNAME_LENGTH,
  institution: 100,
  province: 60,
  regency: 60,
  bio: 480,
  instagram: 60,
  github: 60,
  linkedin: 60,
}

// Lowercase letters, digits and "_": safe in a URL and easy to type.
const USERNAME_PATTERN = /^[a-z0-9_]+$/

/**
 * How a username is stored: no surrounding spaces, no "@" typed by habit,
 * lowercase. "Budi" and "budi" are the same member.
 */
export function normalizeUsername(value: string) {
  return value.trim().replace(/^@/, "").toLowerCase()
}

/** Shown under "Username" when another member already has it. */
export const USERNAME_TAKEN_MESSAGE =
  "Username sudah dipakai. Coba username lain."

/**
 * Answer of the username check. "unknown" means the API could not tell
 * (down, or an error): callers must not treat that as taken.
 */
export type UsernameCheck =
  "available" | "taken" | "unauthenticated" | "unknown"

// Letters, digits and the separators that Instagram, GitHub and LinkedIn
// allow in a handle. A pasted URL fails this because of "/" and ":".
const HANDLE_PATTERN = /^[A-Za-z0-9._-]+$/

/** Drops surrounding spaces and a leading "@" typed by habit. */
export function normalizeHandle(value: string) {
  return value.trim().replace(/^@/, "")
}

/**
 * Trims each skill, drops empty entries, and deduplicates case-insensitively
 * while preserving the first-seen casing.
 */
export function normalizeSkills(skills: readonly string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const raw of skills) {
    const trimmed = raw.trim()
    if (!trimmed) continue
    const key = trimmed.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    result.push(trimmed)
  }
  return result
}

/** The values as they should be stored: trimmed, handles without "@". */
export function cleanValues(values: ProfileValues): ProfileValues {
  return {
    name: values.name.trim(),
    username: normalizeUsername(values.username),
    occupationId: values.occupationId.trim(),
    jobLevel: values.jobLevel.trim(),
    institution: values.institution.trim(),
    workExperience: values.workExperience.trim(),
    joinedYear: values.joinedYear.trim(),
    province: values.province.trim(),
    regency: values.regency.trim(),
    bio: values.bio.trim(),
    skills: normalizeSkills(values.skills),
    instagram: normalizeHandle(values.instagram),
    github: normalizeHandle(values.github),
    linkedin: normalizeHandle(values.linkedin),
  }
}

/** Optional: "" passes. Filled in, it must be a whole number of years. */
function validateWorkExperience(raw: string): string | undefined {
  const value = raw.trim()
  if (!value) return undefined
  if (!/^\d+$/.test(value)) return "Isi dengan angka tahun, misalnya 3."
  if (Number(value) > MAX_WORK_EXPERIENCE_YEARS) {
    return `Maksimal ${MAX_WORK_EXPERIENCE_YEARS} tahun.`
  }
  return undefined
}

/** Optional: "" passes. Filled in, it must be a 4-digit year in range. */
function validateJoinedYear(raw: string): string | undefined {
  const value = raw.trim()
  if (!value) return undefined
  if (!/^\d+$/.test(value)) return "Isi dengan tahun, misalnya 2024."
  const year = Number(value)
  if (year < MIN_JOINED_YEAR || year > MAX_JOINED_YEAR) {
    return `Tahun masuk harus antara ${MIN_JOINED_YEAR} dan ${MAX_JOINED_YEAR}.`
  }
  return undefined
}

/** `value` is already normalized. Errors say what to change, not just "invalid". */
function validateUsername(value: string): string | undefined {
  if (value.length < MIN_USERNAME_LENGTH) {
    return `Minimal ${MIN_USERNAME_LENGTH} karakter.`
  }
  if (value.length > MAX_USERNAME_LENGTH) {
    return `Maksimal ${MAX_USERNAME_LENGTH} karakter.`
  }
  if (!USERNAME_PATTERN.test(value)) {
    return "Hanya huruf, angka, dan garis bawah (_), tanpa spasi."
  }
  return undefined
}

function validate(
  fields: readonly ProfileField[],
  values: ProfileValues
): ProfileErrors {
  const errors: ProfileErrors = {}
  for (const field of fields) {
    if (field === "workExperience") {
      const message = validateWorkExperience(values.workExperience)
      if (message) errors.workExperience = message
      continue
    }
    if (field === "joinedYear") {
      const message = validateJoinedYear(values.joinedYear)
      if (message) errors.joinedYear = message
      continue
    }
    if (field === "skills") {
      if (values.skills.length > MAX_SKILLS) {
        errors.skills = `Maksimal ${MAX_SKILLS} skill.`
      } else if (
        values.skills.some((skill) => skill.trim().length > MAX_SKILL_LENGTH)
      ) {
        errors.skills = `Setiap skill maksimal ${MAX_SKILL_LENGTH} karakter.`
      }
      continue
    }
    const value = values[field].trim()
    const required = REQUIRED[field]
    if (required && !value) {
      errors[field] = required
      continue
    }
    if (field === "username") {
      const message = validateUsername(normalizeUsername(value))
      if (message) errors.username = message
      continue
    }
    if (field === "jobLevel" && !isJobLevel(value)) {
      errors.jobLevel = "Pilih salah satu level pekerjaan."
      continue
    }
    const limit = MAX_LENGTH[field]
    if (limit && value.length > limit) {
      errors[field] = `Maksimal ${limit} karakter.`
    }
  }
  return errors
}

/** Errors for step 1. Keys come out in field order (first one to focus). */
export function validateProfileStep(values: ProfileValues) {
  return validate(profileFields, values)
}

/** Errors for step 2. Every field is optional, but a filled one must be a handle. */
export function validateSocialStep(values: ProfileValues) {
  const errors = validate(socialFields, values)
  for (const field of socialFields) {
    const handle = normalizeHandle(values[field])
    if (!errors[field] && handle && !HANDLE_PATTERN.test(handle)) {
      errors[field] = "Isi username saja, tanpa tautan atau spasi."
    }
  }
  return errors
}

/**
 * The body of `POST /onboarding` and `PUT /profile`. Build it from
 * `cleanValues(values)` once the whole form validated: numbers are real numbers here, and an empty
 * "Pengalaman Kerja" is `null`.
 */
export function toPayload(values: ProfileValues) {
  const years = values.workExperience.trim()
  const joinedYear = values.joinedYear.trim()
  return {
    name: values.name,
    username: values.username,
    occupationId: Number(values.occupationId),
    // Validated as a `JobLevel` by `validateProfileStep` before this is built.
    jobLevel: values.jobLevel as JobLevel,
    institution: values.institution,
    workExperienceYears: years === "" ? null : Number(years),
    joinedYear: joinedYear === "" ? null : Number(joinedYear),
    province: values.province,
    regency: values.regency,
    bio: values.bio,
    skills: values.skills,
    instagram: values.instagram,
    github: values.github,
    linkedin: values.linkedin,
  }
}

export type ProfilePayload = ReturnType<typeof toPayload>

/**
 * The profile shown on the Profil page, as stored by the onboarding
 * (`profiles` table in the API). Text fields are never `null`: a field the
 * member left empty is "" here, so a form input can always take the value
 * as is.
 */
export type MemberProfile = {
  /** Lowercase, no "@", or "" for a profile saved before this field existed */
  username: string
  bio: string
  skills: string[]
  /** ID of the member's `occupations` row, for the Update Profil dropdown */
  occupationId: number
  /** Name of that occupation, for display */
  occupation: string
  /** A `JobLevel` value, or "" for a profile saved before this field existed */
  jobLevel: string
  /** Company, campus or school */
  institution: string
  /** Whole years, or `null` when the member left it empty */
  workExperienceYears: number | null
  /** Year the member joined, or `null` when not set */
  joinedYear: number | null
  province: string
  /** City or regency (kota/kabupaten) */
  regency: string
  /** Handle only, no "@" and no full URL (e.g. "namakamu") */
  instagram: string
  github: string
  linkedin: string
}

/**
 * A stored profile (and the member's name) as the form's values, for the
 * Update Profil form to start from. Numbers become strings, like the inputs.
 */
export function profileToValues(
  name: string,
  profile: MemberProfile
): ProfileValues {
  return {
    name,
    username: profile.username,
    occupationId: String(profile.occupationId),
    jobLevel: profile.jobLevel,
    institution: profile.institution,
    workExperience:
      profile.workExperienceYears === null
        ? ""
        : String(profile.workExperienceYears),
    joinedYear:
      profile.joinedYear === null
        ? String(new Date().getFullYear())
        : String(profile.joinedYear),
    province: profile.province,
    regency: profile.regency,
    bio: profile.bio,
    skills: profile.skills,
    instagram: profile.instagram,
    github: profile.github,
    linkedin: profile.linkedin,
  }
}

/** The profile as `GET /profile` returns it. */
export type StoredProfile = {
  /** `null` for a profile saved before the field existed */
  username: string | null
  occupationId: number
  occupationName: string
  /** `null` for a profile saved before the field existed */
  jobLevel: JobLevel | null
  institution: string | null
  workExperienceYears: number | null
  joinedYear: number | null
  province: string
  regency: string
  bio: string | null
  skills: string[] | null
  instagram: string | null
  github: string | null
  linkedin: string | null
}

/** API profile to `MemberProfile`: `null` columns become "" (see that type). */
export function toMemberProfile(
  stored: StoredProfile | null
): MemberProfile | null {
  if (!stored) return null
  return {
    username: stored.username ?? "",
    bio: stored.bio ?? "",
    skills: stored.skills ?? [],
    occupationId: stored.occupationId,
    occupation: stored.occupationName,
    jobLevel: stored.jobLevel ?? "",
    institution: stored.institution ?? "",
    workExperienceYears: stored.workExperienceYears,
    joinedYear: stored.joinedYear,
    province: stored.province,
    regency: stored.regency,
    instagram: stored.instagram ?? "",
    github: stored.github ?? "",
    linkedin: stored.linkedin ?? "",
  }
}
