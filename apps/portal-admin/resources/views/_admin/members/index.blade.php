@extends('_admin._layout.app')

@section('title', 'Member')

@section('content')
    <x-admin.page-header :title="'Data ' . $page['title']" subtitle="Kelola member yang sudah terdaftar" />

    <div class="mb-6">
        <form action="{{ route('admin.members.index') }}" method="GET" navigate-form
            class="flex flex-col lg:flex-row lg:flex-wrap items-center gap-3">
            <div class="w-full sm:w-64">
                <x-admin.input :label="null" name="keywords" :value="$keywords ?? ''"
                    placeholder="Nama, email, atau username" size="sm" />
            </div>
            <div class="w-full sm:w-44">
                @php
                    $onboardOptions = [
                        'all' => 'Semua Status',
                        '1' => 'Aktif',
                        '0' => 'Belum Aktif',
                    ];
                @endphp
                <x-admin.select :label="null" name="is_onboard" :options="$onboardOptions" :value="$is_onboard ?? 'all'" size="sm"
                    class="cursor-pointer" />
            </div>
            <div class="w-full sm:w-52">
                @php
                    $provinceOptions = ['all' => 'Semua Provinsi'] + ($provinces ?? []);
                @endphp
                <x-admin.select :label="null" id="filter-province" name="province" :options="$provinceOptions"
                    :value="$province ?? 'all'" size="sm" class="cursor-pointer" />
            </div>
            <div class="w-full sm:w-56">
                @php
                    $selectedProvince = $province ?? 'all';
                    $regencyList = [];
                    if ($selectedProvince !== '' && $selectedProvince !== 'all' && isset($regenciesByProvince[$selectedProvince])) {
                        foreach ($regenciesByProvince[$selectedProvince] as $reg) {
                            $regencyList[$reg] = $reg;
                        }
                    } else {
                        foreach ($regenciesByProvince ?? [] as $regs) {
                            foreach ($regs as $reg) {
                                $regencyList[$reg] = $reg;
                            }
                        }
                        ksort($regencyList);
                    }
                    $regencyOptions = ['all' => 'Semua Kota/Kabupaten'] + $regencyList;
                @endphp
                <x-admin.select :label="null" id="filter-regency" name="regency" :options="$regencyOptions"
                    :value="$regency ?? 'all'" size="sm" class="cursor-pointer" />
            </div>
            <div class="flex items-center gap-2">
                <x-admin.button type="submit" size="sm" color="secondary">
                    @include('_admin._layout.icons.search')
                    Cari
                </x-admin.button>
                @if (
                    !empty($keywords) ||
                        (isset($is_onboard) && $is_onboard !== '' && $is_onboard !== 'all') ||
                        (isset($province) && $province !== '' && $province !== 'all') ||
                        (isset($regency) && $regency !== '' && $regency !== 'all'))
                    <x-admin.button href="{{ route('admin.members.index') }}" size="sm" color="outline-secondary">
                        @include('_admin._layout.icons.reset')
                        Reset
                    </x-admin.button>
                @endif
            </div>
        </form>
    </div>

    @if (count($data) > 0)
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            @foreach ($data as $d)
                <div
                    class="flex flex-col h-full justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md dark:border-neutral-700 dark:bg-neutral-800">
                    <div class="space-y-4">
                            {{-- Card Header: Avatar, Name, Email, Status --}}
                            <div class="flex items-start justify-between gap-3">
                                <div class="flex items-center gap-x-3 min-w-0">
                                    @if (!empty($d->image))
                                        <img src="{{ $d->image }}" alt="{{ $d->name }}"
                                            class="shrink-0 size-11 rounded-full object-cover border border-gray-200 dark:border-neutral-700">
                                    @else
                                        <span
                                            class="shrink-0 inline-flex items-center justify-center size-11 rounded-full bg-primary-50 border border-primary-200 dark:bg-primary-900/30 dark:border-primary-800">
                                            <span class="font-semibold text-base text-primary-700 dark:text-primary-300">
                                                {{ strtoupper(substr($d->name, 0, 1)) }}
                                            </span>
                                        </span>
                                    @endif
                                    <div class="min-w-0">
                                        <a navigate href="{{ route('admin.members.detail', $d->id) }}"
                                            class="block text-sm font-semibold text-gray-800 hover:text-primary-600 dark:text-neutral-200 dark:hover:text-primary-400 truncate">
                                            {{ $d->name }}
                                        </a>
                                        <p class="text-xs text-gray-500 dark:text-neutral-400 truncate">
                                            {{ $d->email }}
                                        </p>
                                        @if (!empty($d->username))
                                            <p class="text-xs font-medium text-primary-600 dark:text-primary-400 truncate">
                                                {{ '@' . $d->username }}
                                            </p>
                                        @endif
                                    </div>
                                </div>

                                @if ($d->is_onboard)
                                    <span
                                        class="shrink-0 inline-flex items-center py-1 px-2.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-800/30 dark:text-emerald-400">
                                        Aktif
                                    </span>
                                @else
                                    <span
                                        class="shrink-0 inline-flex items-center py-1 px-2.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-800/30 dark:text-yellow-400">
                                        Belum Aktif
                                    </span>
                                @endif
                            </div>

                            {{-- Badges: Mentor, Job Level & Work Experience --}}
                            @if (!empty($d->is_mentor) || !empty($d->job_level) || $d->work_experience_years !== null)
                                <div class="flex flex-wrap items-center gap-1.5">
                                    @if (!empty($d->is_mentor))
                                        <span
                                            class="inline-flex items-center gap-1 py-0.5 px-2.5 rounded-full text-xs font-semibold tracking-wide bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow-sm shadow-amber-500/30 ring-1 ring-amber-400/50">
                                            <svg class="size-3 shrink-0" xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24" fill="currentColor">
                                                <path
                                                    d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                                            </svg>
                                            Mentor
                                        </span>
                                    @endif

                                    @if (!empty($d->job_level))
                                        @php
                                            $levelBadgeClass = match ($d->job_level) {
                                                'senior' => 'bg-purple-100 text-purple-800 dark:bg-purple-800/30 dark:text-purple-300',
                                                'medior' => 'bg-blue-100 text-blue-800 dark:bg-blue-800/30 dark:text-blue-300',
                                                default => 'bg-teal-100 text-teal-800 dark:bg-teal-800/30 dark:text-teal-300',
                                            };
                                        @endphp
                                        <span
                                            class="inline-flex items-center py-0.5 px-2.5 rounded-full text-xs font-medium {{ $levelBadgeClass }}">
                                            {{ $jobLevels[$d->job_level] ?? $d->job_level }}
                                        </span>
                                    @endif

                                    @if ($d->work_experience_years !== null)
                                        <span
                                            class="inline-flex items-center py-0.5 px-2.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 dark:bg-neutral-700 dark:text-neutral-300">
                                            {{ $d->work_experience_years }} tahun pengalaman
                                        </span>
                                    @endif
                                </div>
                            @endif

                            {{-- Card Body: Profile Details --}}
                            <div
                                class="grid grid-cols-1 gap-2 p-3 rounded-xl bg-gray-50 dark:bg-neutral-900/50 border border-gray-100 dark:border-neutral-700/70 text-xs">
                                <div class="flex items-start justify-between gap-2">
                                    <span class="text-gray-500 dark:text-neutral-400 shrink-0">Pekerjaan</span>
                                    <span class="text-right font-medium text-gray-800 dark:text-neutral-200">
                                        @if (!empty($d->occupation_name))
                                            {{ $d->occupation_name }}
                                        @else
                                            <span class="text-gray-400 dark:text-neutral-500">-</span>
                                        @endif
                                    </span>
                                </div>

                                <div class="flex items-start justify-between gap-2">
                                    <span class="text-gray-500 dark:text-neutral-400 shrink-0">Instansi</span>
                                    <span class="text-right font-medium text-gray-800 dark:text-neutral-200 truncate">
                                        {{ $d->institution ?? '-' }}
                                    </span>
                                </div>

                                <div class="flex items-start justify-between gap-2">
                                    <span class="text-gray-500 dark:text-neutral-400 shrink-0">Domisili</span>
                                    <span class="text-right font-medium text-gray-800 dark:text-neutral-200 truncate">
                                        @if (!empty($d->regency) || !empty($d->province))
                                            {{ $d->regency ?? '-' }}{{ !empty($d->province) ? ', ' . $d->province : '' }}
                                        @else
                                            <span class="text-gray-400 dark:text-neutral-500">-</span>
                                        @endif
                                    </span>
                                </div>
                            </div>

                            @php
                                $memberSkills = is_string($d->skills ?? null)
                                    ? json_decode($d->skills, true)
                                    : ($d->skills ?? []);
                                $memberSkills = is_array($memberSkills) ? array_filter($memberSkills) : [];
                            @endphp
                            @if (!empty($memberSkills))
                                <div class="mt-3">
                                    <p class="text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-neutral-500 mb-1.5">
                                        Skills
                                    </p>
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
                        </div>

                        {{-- Card Footer: Date & Actions --}}
                        <div
                            class="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-neutral-700/70">
                            <span class="text-xs text-gray-500 dark:text-neutral-400">
                                Terdaftar {{ \Carbon\Carbon::parse($d->created_at)->translatedFormat('d M Y') }}
                            </span>

                            <div class="flex items-center gap-x-1">
                                @if (!empty($d->username))
                                    <a target="_blank" rel="noopener noreferrer"
                                        class="inline-flex items-center justify-center size-8 text-sm font-semibold rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:border-emerald-300 focus:outline-none focus:bg-emerald-100 disabled:opacity-50 disabled:pointer-events-none dark:border-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-400 dark:hover:bg-emerald-800/30 dark:hover:border-emerald-700"
                                        href="{{ rtrim(config('app.web_url'), '/') . '/profile/' . $d->username }}"
                                        title="Public Profile">
                                        <svg class="shrink-0 size-4" xmlns="http://www.w3.org/2000/svg" width="24"
                                            height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                            <path d="M15 3h6v6" />
                                            <path d="M10 14 21 3" />
                                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                        </svg>
                                    </a>
                                @endif
                                <a navigate
                                    class="inline-flex items-center justify-center size-8 text-sm font-semibold rounded-lg border border-gray-200 bg-white text-gray-800 hover:bg-gray-100 disabled:opacity-50 disabled:pointer-events-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
                                    href="{{ route('admin.members.detail', $d->id) }}" title="View">
                                    @include('_admin._layout.icons.view_detail')
                                </a>
                                <a navigate
                                    class="inline-flex items-center justify-center size-8 text-sm font-semibold rounded-lg border border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100 hover:border-primary-300 focus:outline-none focus:bg-primary-100 disabled:opacity-50 disabled:pointer-events-none dark:border-primary-800 dark:bg-primary-900/20 dark:text-primary-400 dark:hover:bg-primary-800/30 dark:hover:border-primary-700"
                                    href="{{ route('admin.members.update', $d->id) }}" title="Edit">
                                    @include('_admin._layout.icons.pencil')
                                </a>
                                <button type="button"
                                    class="inline-flex items-center justify-center size-8 text-sm font-semibold rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 hover:border-red-300 focus:outline-none focus:bg-red-100 disabled:opacity-50 disabled:pointer-events-none dark:border-red-800 dark:bg-red-900/20 dark:text-red-500 dark:hover:bg-red-800/30 dark:hover:border-red-700 cursor-pointer"
                                    title="Delete" data-hs-overlay="#delete-modal"
                                    onclick="setDeleteMemberData({{ Js::from($d->id) }}, {{ Js::from($d->name) }})">
                                    @include('_admin._layout.icons.trash')
                                </button>
                            </div>
                        </div>
                </div>
            @endforeach
        </div>

        @if ($data->hasPages())
            <div class="mt-6 flex justify-end">
                {{ $data->links() }}
            </div>
        @endif
    @else
        <div
            class="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs dark:border-neutral-700 dark:bg-neutral-800">
            <x-admin.empty-state />
        </div>
    @endif

    <!-- Delete Confirmation Modal -->
    <div id="delete-modal" class="hs-overlay hidden size-full fixed top-0 start-0 z-80 overflow-x-hidden overflow-y-auto"
        role="dialog" tabindex="-1" aria-labelledby="delete-modal-label">
        <div
            class="hs-overlay-open:mt-7 hs-overlay-open:opacity-100 hs-overlay-open:duration-500 mt-0 opacity-0 ease-out transition-all sm:max-w-lg sm:w-full m-3 sm:mx-auto">
            <div
                class="relative flex flex-col bg-white border shadow-sm rounded-xl dark:bg-neutral-800 dark:border-neutral-700">
                <div class="absolute top-2 end-2">
                    <button type="button"
                        class="size-8 inline-flex justify-center items-center gap-x-2 rounded-full border border-transparent bg-gray-100 text-gray-800 hover:bg-gray-200 focus:outline-none focus:bg-gray-200 disabled:opacity-50 disabled:pointer-events-none dark:bg-neutral-700 dark:hover:bg-neutral-600 dark:text-neutral-400 dark:focus:bg-neutral-600"
                        aria-label="Close" data-hs-overlay="#delete-modal">
                        <span class="sr-only">Close</span>
                        @include('_admin._layout.icons.close_modal')
                    </button>
                </div>

                <div class="p-4 sm:p-10 text-center overflow-y-auto">
                    <span
                        class="mb-4 inline-flex justify-center items-center size-14 rounded-full border-4 border-red-50 bg-red-100 text-red-500 dark:bg-red-700 dark:border-red-600 dark:text-red-100">
                        @include('_admin._layout.icons.warning_modal')
                    </span>

                    <h3 id="delete-modal-label" class="mb-2 text-xl font-bold text-gray-800 dark:text-neutral-200">
                        Hapus Member
                    </h3>
                    <p class="text-gray-500 dark:text-neutral-500">
                        Apakah Anda yakin ingin menghapus member <span id="delete-member-name"
                            class="font-semibold text-gray-800 dark:text-neutral-200"></span>?
                        <br>Seluruh data profil dan sesi member akan ikut terhapus dan tindakan ini tidak dapat dibatalkan.
                    </p>

                    <div class="mt-6 flex justify-center gap-x-4">
                        <button type="button"
                            class="py-2 px-3 inline-flex items-center gap-x-2 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-800 shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:bg-gray-50 dark:bg-transparent dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:focus:bg-neutral-800"
                            data-hs-overlay="#delete-modal">
                            Batal
                        </button>
                        <form id="delete-form" method="POST" class="inline">
                            @csrf
                            @method('DELETE')
                            <button type="submit"
                                class="py-2 px-3 inline-flex items-center gap-x-2 text-sm font-medium rounded-lg border border-transparent bg-red-600 text-white hover:bg-red-700 focus:outline-none focus:bg-red-700 disabled:opacity-50 disabled:pointer-events-none cursor-pointer">
                                Ya, Hapus
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        function setDeleteMemberData(id, name) {
            document.getElementById('delete-member-name').textContent = name;
            document.getElementById('delete-form').action = '{{ url('admin/members/delete') }}/' + encodeURIComponent(id);
        }

        (() => {
            const regenciesByProvince = {{ Js::from($regenciesByProvince ?? []) }};
            const provinceSelect = document.getElementById('filter-province');
            const regencySelect = document.getElementById('filter-regency');

            if (!provinceSelect || !regencySelect) return;

            provinceSelect.addEventListener('change', () => {
                const selectedProvince = provinceSelect.value;
                let items = [];

                if (selectedProvince && selectedProvince !== 'all' && regenciesByProvince[selectedProvince]) {
                    items = regenciesByProvince[selectedProvince];
                } else {
                    const allSet = new Set();
                    Object.values(regenciesByProvince).forEach((list) => {
                        list.forEach((name) => allSet.add(name));
                    });
                    items = Array.from(allSet).sort();
                }

                regencySelect.innerHTML = '';
                const defaultOpt = document.createElement('option');
                defaultOpt.value = 'all';
                defaultOpt.textContent = 'Semua Kota/Kabupaten';
                regencySelect.appendChild(defaultOpt);

                items.forEach((name) => {
                    const opt = document.createElement('option');
                    opt.value = name;
                    opt.textContent = name;
                    regencySelect.appendChild(opt);
                });
            });
        })();
    </script>
@endsection
