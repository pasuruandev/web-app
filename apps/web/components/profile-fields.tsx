import { ComboboxField } from "@/components/combobox-field"
import {
  describedBy,
  Field,
  fieldClassName,
  SelectField,
} from "@/components/form-field"
import { SkillsInput } from "@/components/skills-input"
import {
  JOB_LEVEL_OPTIONS,
  MAX_JOINED_YEAR,
  MAX_LENGTH,
  MAX_SKILLS,
  MAX_USERNAME_LENGTH,
  MAX_WORK_EXPERIENCE_YEARS,
  MIN_JOINED_YEAR,
  MIN_USERNAME_LENGTH,
  type Occupation,
  type ProfileFieldsProps,
  type Region,
} from "@/lib/profile"

const USERNAME_HINT = `${MIN_USERNAME_LENGTH}-${MAX_USERNAME_LENGTH} karakter: huruf, angka, dan garis bawah (_).`

const WORK_EXPERIENCE_HINT =
  "Lama bekerja atau belajar di bidang ini, dalam tahun."

const JOINED_YEAR_HINT = "Tahun pertama kali bergabung dengan PasuruanDev."

const REGENCY_HINT = "Pilih provinsi lebih dulu."

const SKILLS_HINT = `Tekan Enter atau koma (,) untuk memisahkan skill. Maksimal ${MAX_SKILLS} skill.`

/**
 * Who the member is (step 1 of onboarding, the first half of Update Profil). Name, username, occupation, job level,
 * province and city/regency are required. Domisili sits in its own group at the bottom, since it is
 * two fields rather than one: Kota/Kabupaten is a searchable list of only the regencies of the
 * chosen Provinsi.
 */
export function ProfileFields({
  values,
  errors,
  onChange,
  occupations,
  regions,
}: ProfileFieldsProps & {
  /** Options of the dropdown, from the API (`occupations` table). */
  occupations: readonly Occupation[]
  /** Options of the Domisili dropdowns, from the API (region list). */
  regions: readonly Region[]
}) {
  const bioHint = `${values.bio.length}/${MAX_LENGTH.bio} karakter`
  const regencies =
    regions.find((region) => region.province === values.province)?.regencies ??
    []
  const regencyHint = values.province ? undefined : REGENCY_HINT

  function handleProvinceChange(province: string) {
    onChange("province", province)
    // A kota/kabupaten belongs to one province: the old pick no longer fits.
    onChange("regency", "")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Nama" required error={errors.name}>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={values.name}
            onChange={(event) => onChange("name", event.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={describedBy("name", { error: errors.name })}
            className={fieldClassName(!!errors.name)}
          />
        </Field>

        <Field
          id="username"
          label="Username"
          required
          error={errors.username}
          hint={USERNAME_HINT}
        >
          <div className="relative w-full">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted-foreground"
            >
              @
            </span>
            <input
              id="username"
              name="username"
              type="text"
              // Not "username": that would make browsers fill in the
              // sign-in email here.
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              placeholder="namakamu"
              value={values.username}
              onChange={(event) => onChange("username", event.target.value)}
              aria-invalid={!!errors.username}
              aria-describedby={describedBy("username", {
                error: errors.username,
                hint: USERNAME_HINT,
              })}
              className={fieldClassName(!!errors.username, "pl-8")}
            />
          </div>
        </Field>

        <Field
          id="occupationId"
          label="Pekerjaan"
          required
          error={errors.occupationId}
        >
          <SelectField
            id="occupationId"
            required
            value={values.occupationId}
            onChange={(value) => onChange("occupationId", value)}
            options={occupations.map((occupation) => ({
              value: String(occupation.id),
              label: occupation.name,
            }))}
            placeholder="Pilih pekerjaan"
            error={errors.occupationId}
          />
        </Field>

        <Field
          id="jobLevel"
          label="Level Pekerjaan"
          required
          error={errors.jobLevel}
        >
          <SelectField
            id="jobLevel"
            required
            value={values.jobLevel}
            onChange={(value) => onChange("jobLevel", value)}
            options={JOB_LEVEL_OPTIONS}
            placeholder="Pilih level"
            error={errors.jobLevel}
          />
        </Field>

        <Field
          id="institution"
          label="Nama Instansi"
          error={errors.institution}
        >
          <input
            id="institution"
            name="institution"
            type="text"
            autoComplete=""
            placeholder="Perusahaan / Kampus / Sekolah"
            value={values.institution}
            onChange={(event) => onChange("institution", event.target.value)}
            aria-invalid={!!errors.institution}
            aria-describedby={describedBy("institution", {
              error: errors.institution,
            })}
            className={fieldClassName(!!errors.institution)}
          />
        </Field>

        <Field
          id="workExperience"
          label="Pengalaman Kerja"
          error={errors.workExperience}
          hint={WORK_EXPERIENCE_HINT}
        >
          <div className="relative w-full">
            <input
              id="workExperience"
              name="workExperience"
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_WORK_EXPERIENCE_YEARS}
              step={1}
              value={values.workExperience}
              onChange={(event) =>
                onChange("workExperience", event.target.value)
              }
              aria-invalid={!!errors.workExperience}
              aria-describedby={describedBy("workExperience", {
                error: errors.workExperience,
                hint: WORK_EXPERIENCE_HINT,
              })}
              className={fieldClassName(!!errors.workExperience, "pr-14")}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-muted-foreground"
            >
              tahun
            </span>
          </div>
        </Field>

        <Field
          id="joinedYear"
          label="Tahun Masuk"
          error={errors.joinedYear}
          hint={JOINED_YEAR_HINT}
        >
          <input
            id="joinedYear"
            name="joinedYear"
            type="number"
            inputMode="numeric"
            min={MIN_JOINED_YEAR}
            max={MAX_JOINED_YEAR}
            step={1}
            placeholder={String(new Date().getFullYear())}
            value={values.joinedYear}
            onChange={(event) => onChange("joinedYear", event.target.value)}
            aria-invalid={!!errors.joinedYear}
            aria-describedby={describedBy("joinedYear", {
              error: errors.joinedYear,
              hint: JOINED_YEAR_HINT,
            })}
            className={fieldClassName(!!errors.joinedYear)}
          />
        </Field>

        <Field
          id="bio"
          label="Tentang Saya"
          error={errors.bio}
          hint={bioHint}
          className="sm:col-span-2"
        >
          <textarea
            id="bio"
            name="bio"
            rows={4}
            value={values.bio}
            onChange={(event) => onChange("bio", event.target.value)}
            aria-invalid={!!errors.bio}
            aria-describedby={describedBy("bio", {
              error: errors.bio,
              hint: bioHint,
            })}
            className={fieldClassName(!!errors.bio, "resize-y")}
          />
        </Field>

        <Field
          id="skills"
          label="Skills"
          error={errors.skills}
          hint={SKILLS_HINT}
          className="sm:col-span-2"
        >
          <SkillsInput
            id="skills"
            value={values.skills}
            onChange={(next) => onChange("skills", next)}
            error={errors.skills}
            hint={SKILLS_HINT}
          />
        </Field>
      </div>

      {/* Domisili last: it is two fields, not one, so it gets its own group. */}
      <div className="border-t border-[var(--glass-hairline)] pt-6">
        <h3 className="text-sm font-semibold">Domisili</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Provinsi dan kota atau kabupaten tempat kamu tinggal sekarang.
        </p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field
            id="province"
            label="Provinsi"
            required
            error={errors.province}
          >
            <SelectField
              id="province"
              required
              value={values.province}
              onChange={handleProvinceChange}
              options={regions.map((region) => region.province)}
              placeholder="Pilih provinsi"
              error={errors.province}
            />
          </Field>
          <Field
            id="regency"
            label="Kota/Kabupaten"
            required
            error={errors.regency}
            hint={regencyHint}
          >
            <ComboboxField
              id="regency"
              required
              disabled={!values.province}
              value={values.regency}
              onChange={(value) => onChange("regency", value)}
              options={regencies}
              placeholder="Cari kota/kabupaten"
              error={errors.regency}
              hint={regencyHint}
            />
          </Field>
        </div>
      </div>
    </div>
  )
}
