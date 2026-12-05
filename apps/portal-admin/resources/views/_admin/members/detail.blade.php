@extends('_admin._layout.app')

@section('title', 'Detail Member')

@section('content')
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <x-admin.card class="lg:col-span-2">
            <div class="px-3 py-3 border-b border-gray-200 dark:border-neutral-700 flex items-center justify-between">
                <div class="flex items-center">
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
                            Detail Data Member
                        </h2>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <form action="{{ route('admin.members.toggleMentor', $data->id) }}" method="POST" navigate-form>
                        @csrf
                        @if (!empty($data->is_mentor))
                            <x-admin.button type="submit" size="sm" color="outline-secondary">
                                Hapus Status Mentor
                            </x-admin.button>
                        @else
                            <x-admin.button type="submit" size="sm" color="secondary">
                                Tandai Sebagai Mentor
                            </x-admin.button>
                        @endif
                    </form>
                    <x-admin.button href="{{ route('admin.members.update', $data->id) }}" size="sm" color="primary">
                        @include('_admin._layout.icons.pencil')
                        Edit
                    </x-admin.button>
                </div>
            </div>

            <div class="p-3">
                <div class="flex items-center gap-x-6 mb-8">
                    @if (!empty($data->image))
                        <img src="{{ $data->image }}" alt="{{ $data->name }}"
                            class="size-20 rounded-full object-cover border border-gray-200 dark:border-neutral-700">
                    @else
                        <div
                            class="inline-flex items-center justify-center size-20 rounded-full bg-primary-100 text-primary-600 text-3xl font-bold dark:bg-primary-800/30 dark:text-primary-400">
                            {{ strtoupper(substr($data->name, 0, 1)) }}
                        </div>
                    @endif
                    <div>
                        <h3 class="text-2xl font-bold text-gray-800 dark:text-white">{{ $data->name }}</h3>
                        <p class="text-gray-500 dark:text-neutral-400">
                            {{ $data->email }}
                            @if (!empty($data->username))
                                &middot; <span class="text-primary-600 dark:text-primary-400">{{ '@' . $data->username }}</span>
                            @endif
                        </p>
                        <div class="mt-2 flex flex-wrap gap-2">
                            @if ($data->is_onboard)
                                <span
                                    class="inline-flex items-center gap-x-1.5 py-1 px-3 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-800/30 dark:text-emerald-400">
                                    Aktif
                                </span>
                            @else
                                <span
                                    class="inline-flex items-center gap-x-1.5 py-1 px-3 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-800/30 dark:text-yellow-400">
                                    Belum Aktif
                                </span>
                            @endif

                            @if ($data->email_verified)
                                <span
                                    class="inline-flex items-center gap-x-1.5 py-1 px-3 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-800/30 dark:text-blue-400">
                                    Email Terverifikasi
                                </span>
                            @else
                                <span
                                    class="inline-flex items-center gap-x-1.5 py-1 px-3 rounded-full text-xs font-medium bg-gray-100 text-gray-700 dark:bg-neutral-700 dark:text-neutral-300">
                                    Email Belum Terverifikasi
                                </span>
                            @endif

                            @if (!empty($data->is_mentor))
                                <span
                                    class="inline-flex items-center gap-x-1.5 py-1 px-3 rounded-full text-xs font-semibold tracking-wide bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow-sm shadow-amber-500/30 ring-1 ring-amber-400/50">
                                    <svg class="size-3.5 shrink-0" xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24" fill="currentColor">
                                        <path
                                            d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                                    </svg>
                                    Mentor
                                </span>
                            @endif
                        </div>
                    </div>
                </div>

                @if (!empty($data->profile_user_id))
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                        <div
                            class="p-4 bg-gray-50 rounded-xl dark:bg-neutral-700/50 border border-gray-100 dark:border-neutral-700">
                            <p class="text-xs text-gray-500 dark:text-neutral-400 uppercase tracking-wide font-semibold mb-1">
                                Pekerjaan</p>
                            <p class="text-sm font-medium text-gray-800 dark:text-neutral-200">
                                {{ $data->occupation_name ?? '-' }}
                            </p>
                        </div>

                        <div
                            class="p-4 bg-gray-50 rounded-xl dark:bg-neutral-700/50 border border-gray-100 dark:border-neutral-700">
                            <p class="text-xs text-gray-500 dark:text-neutral-400 uppercase tracking-wide font-semibold mb-1">
                                Level &amp; Pengalaman</p>
                            <p class="text-sm font-medium text-gray-800 dark:text-neutral-200">
                                {{ $jobLevels[$data->job_level] ?? ($data->job_level ?? '-') }}
                                @if ($data->work_experience_years !== null)
                                    &middot; {{ $data->work_experience_years }} tahun
                                @endif
                            </p>
                        </div>

                        <div
                            class="p-4 bg-gray-50 rounded-xl dark:bg-neutral-700/50 border border-gray-100 dark:border-neutral-700">
                            <p class="text-xs text-gray-500 dark:text-neutral-400 uppercase tracking-wide font-semibold mb-1">
                                Instansi / Perusahaan / Kampus</p>
                            <p class="text-sm font-medium text-gray-800 dark:text-neutral-200">
                                {{ $data->institution ?? '-' }}
                            </p>
                        </div>

                        <div
                            class="p-4 bg-gray-50 rounded-xl dark:bg-neutral-700/50 border border-gray-100 dark:border-neutral-700">
                            <p class="text-xs text-gray-500 dark:text-neutral-400 uppercase tracking-wide font-semibold mb-1">
                                Domisili</p>
                            <p class="text-sm font-medium text-gray-800 dark:text-neutral-200">
                                {{ $data->regency ?? '-' }}, {{ $data->province ?? '-' }}
                            </p>
                        </div>
                    </div>

                    @if (!empty($data->bio))
                        <div
                            class="p-4 mb-6 bg-gray-50 rounded-xl dark:bg-neutral-700/50 border border-gray-100 dark:border-neutral-700">
                            <p class="text-xs text-gray-500 dark:text-neutral-400 uppercase tracking-wide font-semibold mb-1">
                                Bio</p>
                            <p class="text-sm text-gray-800 dark:text-neutral-200 whitespace-pre-line">{{ $data->bio }}</p>
                        </div>
                    @endif

                    @php
                        $memberSkills = is_string($data->skills ?? null)
                            ? json_decode($data->skills, true)
                            : ($data->skills ?? []);
                        $memberSkills = is_array($memberSkills) ? array_filter($memberSkills) : [];
                    @endphp
                    @if (!empty($memberSkills))
                        <div
                            class="p-4 mb-6 bg-gray-50 rounded-xl dark:bg-neutral-700/50 border border-gray-100 dark:border-neutral-700">
                            <p class="text-xs text-gray-500 dark:text-neutral-400 uppercase tracking-wide font-semibold mb-2">
                                Skills</p>
                            <div class="flex flex-wrap gap-1.5">
                                @foreach ($memberSkills as $skill)
                                    <span
                                        class="inline-flex items-center py-0.5 px-2.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800/50">
                                        {{ $skill }}
                                    </span>
                                @endforeach
                            </div>
                        </div>
                    @endif

                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                        <div
                            class="p-4 bg-gray-50 rounded-xl dark:bg-neutral-700/50 border border-gray-100 dark:border-neutral-700">
                            <p class="text-xs text-gray-500 dark:text-neutral-400 uppercase tracking-wide font-semibold mb-1">
                                Instagram</p>
                            <p class="text-sm font-medium text-gray-800 dark:text-neutral-200">
                                {{ !empty($data->instagram) ? '@' . $data->instagram : '-' }}
                            </p>
                        </div>
                        <div
                            class="p-4 bg-gray-50 rounded-xl dark:bg-neutral-700/50 border border-gray-100 dark:border-neutral-700">
                            <p class="text-xs text-gray-500 dark:text-neutral-400 uppercase tracking-wide font-semibold mb-1">
                                GitHub</p>
                            <p class="text-sm font-medium text-gray-800 dark:text-neutral-200">
                                {{ $data->github ?? '-' }}
                            </p>
                        </div>
                        <div
                            class="p-4 bg-gray-50 rounded-xl dark:bg-neutral-700/50 border border-gray-100 dark:border-neutral-700">
                            <p class="text-xs text-gray-500 dark:text-neutral-400 uppercase tracking-wide font-semibold mb-1">
                                LinkedIn</p>
                            <p class="text-sm font-medium text-gray-800 dark:text-neutral-200">
                                {{ $data->linkedin ?? '-' }}
                            </p>
                        </div>
                    </div>
                @else
                    <div
                        class="p-4 mb-6 rounded-xl border border-yellow-200 bg-yellow-50 text-sm text-yellow-800 dark:border-yellow-800/50 dark:bg-yellow-900/20 dark:text-yellow-300">
                        Member ini belum mengisi profil onboarding.
                    </div>
                @endif

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div
                        class="p-4 bg-gray-50 rounded-xl dark:bg-neutral-700/50 border border-gray-100 dark:border-neutral-700">
                        <p class="text-xs text-gray-500 dark:text-neutral-400 uppercase tracking-wide font-semibold mb-1">
                            Terdaftar Pada</p>
                        <p class="text-sm font-medium text-gray-800 dark:text-neutral-200">
                            {{ \Carbon\Carbon::parse($data->created_at)->translatedFormat('d F Y, H:i') }}
                        </p>
                        <p class="text-xs text-gray-400 dark:text-neutral-500 mt-0.5">
                            {{ \Carbon\Carbon::parse($data->created_at)->diffForHumans() }}
                        </p>
                    </div>

                    @if (!empty($data->updated_at))
                        <div
                            class="p-4 bg-gray-50 rounded-xl dark:bg-neutral-700/50 border border-gray-100 dark:border-neutral-700">
                            <p class="text-xs text-gray-500 dark:text-neutral-400 uppercase tracking-wide font-semibold mb-1">
                                Terakhir Diupdate</p>
                            <p class="text-sm font-medium text-gray-800 dark:text-neutral-200">
                                {{ \Carbon\Carbon::parse($data->updated_at)->translatedFormat('d F Y, H:i') }}
                            </p>
                            <p class="text-xs text-gray-400 dark:text-neutral-500 mt-0.5">
                                {{ \Carbon\Carbon::parse($data->updated_at)->diffForHumans() }}
                            </p>
                        </div>
                    @endif
                </div>
            </div>
        </x-admin.card>
    </div>
@endsection
