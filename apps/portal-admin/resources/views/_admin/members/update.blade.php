@extends('_admin._layout.app')

@section('title', 'Edit Member')

@section('content')
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <x-admin.card>
            <div class="px-3 py-3 border-b border-gray-200 dark:border-neutral-700 flex items-center">
                <a navigate href="{{ route('admin.members.index') }}"
                    class="py-3 px-3 inline-flex items-center gap-x-2 text-xl rounded-xl border border-gray-200 bg-white text-gray-800 shadow-md hover:bg-gray-50 focus:outline-hidden focus:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none dark:bg-neutral-800 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-700 dark:focus:bg-neutral-700 cursor-pointer">
                    <svg class="shrink-0 size-5" xmlns="http://www.w3.org/2000/svg" width="90" height="90"
                        viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                        stroke-linejoin="round">
                        <path d="m12 19-7-7 7-7" />
                        <path d="M19 12H5" />
                    </svg>
                </a>
                <div class="ms-3">
                    <h2 class="text-xl font-semibold text-gray-800 dark:text-neutral-200">
                        Edit Data Member
                    </h2>
                </div>
            </div>

            <form id="update-form" class="p-3 space-y-4" navigate-form
                action="{{ route('admin.members.doUpdate', $data->id) }}" method="POST">
                @csrf

                <x-admin.input label="Nama Lengkap" name="name" :value="old('name', $data->name ?? '')"
                    placeholder="Nama lengkap member" :required="true" :error="$errors->first('name')" />

                <x-admin.input label="Email" type="email" name="email" :value="old('email', $data->email ?? '')"
                    placeholder="email@example.com" :required="true" :error="$errors->first('email')" />

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                    <label
                        class="flex items-center gap-x-3 p-3 border border-gray-200 rounded-lg text-sm dark:border-neutral-700 dark:bg-neutral-900 cursor-pointer">
                        <input type="checkbox" name="email_verified" value="1"
                            class="shrink-0 border-gray-200 rounded text-primary-600 focus:ring-primary-500 dark:bg-neutral-800 dark:border-neutral-700"
                            {{ old('email_verified', $data->email_verified ?? false) ? 'checked' : '' }}>
                        <span class="text-gray-700 dark:text-neutral-300">Email Terverifikasi</span>
                    </label>

                    <label
                        class="flex items-center gap-x-3 p-3 border border-gray-200 rounded-lg text-sm dark:border-neutral-700 dark:bg-neutral-900 cursor-pointer">
                        <input type="checkbox" name="is_onboard" value="1"
                            class="shrink-0 border-gray-200 rounded text-primary-600 focus:ring-primary-500 dark:bg-neutral-800 dark:border-neutral-700"
                            {{ old('is_onboard', $data->is_onboard ?? false) ? 'checked' : '' }}>
                        <span class="text-gray-700 dark:text-neutral-300">Aktif</span>
                    </label>

                    <label
                        class="flex items-center gap-x-3 p-3 border border-gray-200 rounded-lg text-sm dark:border-neutral-700 dark:bg-neutral-900 cursor-pointer">
                        <input type="checkbox" name="is_mentor" value="1"
                            class="shrink-0 border-gray-200 rounded text-primary-600 focus:ring-primary-500 dark:bg-neutral-800 dark:border-neutral-700"
                            {{ old('is_mentor', $data->is_mentor ?? false) ? 'checked' : '' }}>
                        <span class="text-gray-700 dark:text-neutral-300">Mentor</span>
                    </label>
                </div>

                @if (!empty($data->profile_user_id))
                    <div class="pt-4 border-t border-gray-200 dark:border-neutral-700 space-y-4">
                        <h3 class="text-sm font-semibold text-gray-700 dark:text-neutral-300 uppercase tracking-wide">
                            Profil Member
                        </h3>

                        <x-admin.input label="Username" name="username" :value="old('username', $data->username ?? '')"
                            placeholder="username_tanpa_at" :error="$errors->first('username')" />

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <x-admin.select label="Pekerjaan" name="occupation_id" :options="$occupations"
                                :value="old('occupation_id', $data->occupation_id ?? '')" placeholder="-- Pilih Pekerjaan --"
                                :required="true" :error="$errors->first('occupation_id')" />

                            <x-admin.select label="Level Pekerjaan" name="job_level" :options="$jobLevels"
                                :value="old('job_level', $data->job_level ?? '')" placeholder="-- Pilih Level --"
                                :error="$errors->first('job_level')" />
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <x-admin.input label="Instansi / Perusahaan / Kampus" name="institution"
                                :value="old('institution', $data->institution ?? '')" placeholder="Nama instansi"
                                :error="$errors->first('institution')" />

                            <x-admin.input label="Pengalaman Kerja (Tahun)" type="number" name="work_experience_years"
                                :value="old('work_experience_years', $data->work_experience_years ?? '')"
                                placeholder="0" min="0" max="255" :error="$errors->first('work_experience_years')" />
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <x-admin.input label="Provinsi" name="province" :value="old('province', $data->province ?? '')"
                                placeholder="Jawa Timur" :required="true" :error="$errors->first('province')" />

                            <x-admin.input label="Kota / Kabupaten" name="regency" :value="old('regency', $data->regency ?? '')"
                                placeholder="Kabupaten Pasuruan" :required="true" :error="$errors->first('regency')" />
                        </div>

                        <div class="space-y-2">
                            <label for="bio" class="text-sm text-gray-600 dark:text-neutral-200">Bio</label>
                            <textarea id="bio" name="bio" rows="3" maxlength="480"
                                class="py-2.5 px-4 block w-full border border-gray-200 rounded-lg sm:text-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-neutral-900 dark:border-neutral-700 dark:text-neutral-400"
                                placeholder="Ceritakan singkat tentang member...">{{ old('bio', $data->bio ?? '') }}</textarea>
                            @error('bio')
                                <p class="text-xs text-red-600 mt-1">{{ $message }}</p>
                            @enderror
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <x-admin.input label="Instagram" name="instagram" :value="old('instagram', $data->instagram ?? '')"
                                placeholder="username" :error="$errors->first('instagram')" />

                            <x-admin.input label="GitHub" name="github" :value="old('github', $data->github ?? '')"
                                placeholder="username" :error="$errors->first('github')" />

                            <x-admin.input label="LinkedIn" name="linkedin" :value="old('linkedin', $data->linkedin ?? '')"
                                placeholder="username" :error="$errors->first('linkedin')" />
                        </div>
                    </div>
                @endif

                <div class="flex justify-start gap-x-2 pt-2">
                    <a navigate href="{{ route('admin.members.index') }}"
                        class="py-2 px-3 inline-flex items-center gap-x-2 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-800 shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:bg-gray-50 dark:bg-transparent dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:focus:bg-neutral-800">
                        Batal
                    </a>
                    <x-admin.button type="submit" color="primary">
                        <svg class="shrink-0 size-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24"
                            viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                            stroke-linejoin="round">
                            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                            <polyline points="17 21 17 13 7 13 7 21" />
                            <polyline points="7 3 7 8 15 8" />
                        </svg>
                        Simpan Perubahan
                    </x-admin.button>
                </div>
            </form>
        </x-admin.card>
    </div>
@endsection
