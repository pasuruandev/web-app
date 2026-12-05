<?php

namespace App\Usecase\Admin;

use App\Constants\DatabaseConst;
use App\Constants\ResponseConst;
use App\Http\Presenter\Response;
use App\Usecase\Usecase;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class MemberUsecase extends Usecase
{
    public function __construct() {}

    /**
     * @return array<string, string>
     */
    public static function getJobLevels(): array
    {
        return [
            'junior' => 'Junior / Freshgraduate',
            'medior' => 'Medior',
            'senior' => 'Senior',
        ];
    }

    /**
     * Get all registered members with optional filters and pagination.
     *
     * @param  array{keywords?: string|null, is_onboard?: string|null, province?: string|null, regency?: string|null, no_pagination?: bool}  $filterData
     */
    public function getAll(array $filterData = []): array
    {
        try {
            $query = DB::table(DatabaseConst::MEMBER().' as u')
                ->leftJoin(DatabaseConst::PROFILE().' as p', 'u.id', '=', 'p.user_id')
                ->leftJoin(DatabaseConst::OCCUPATION().' as o', 'p.occupation_id', '=', 'o.id')
                ->select(
                    'u.id',
                    'u.name',
                    'u.email',
                    'u.email_verified',
                    'u.image',
                    'u.is_onboard',
                    'u.is_mentor',
                    'u.created_at',
                    'u.updated_at',
                    'p.user_id as profile_user_id',
                    'p.username',
                    'p.occupation_id',
                    'o.name as occupation_name',
                    'p.job_level',
                    'p.institution',
                    'p.work_experience_years',
                    'p.province',
                    'p.regency',
                    'p.bio',
                    'p.skills',
                    'p.instagram',
                    'p.github',
                    'p.linkedin'
                )
                ->when($filterData['keywords'] ?? false, function ($query, $keywords) {
                    return $query->where(function ($q) use ($keywords) {
                        $q->where('u.name', 'like', '%'.$keywords.'%')
                            ->orWhere('u.email', 'like', '%'.$keywords.'%')
                            ->orWhere('p.username', 'like', '%'.$keywords.'%');
                    });
                })
                ->when(isset($filterData['is_onboard']) && $filterData['is_onboard'] !== '' && $filterData['is_onboard'] !== 'all', function ($query) use ($filterData) {
                    return $query->where('u.is_onboard', (int) $filterData['is_onboard']);
                })
                ->when(isset($filterData['province']) && $filterData['province'] !== '' && $filterData['province'] !== 'all', function ($query) use ($filterData) {
                    return $query->where('p.province', $filterData['province']);
                })
                ->when(isset($filterData['regency']) && $filterData['regency'] !== '' && $filterData['regency'] !== 'all', function ($query) use ($filterData) {
                    return $query->where('p.regency', $filterData['regency']);
                })
                ->orderBy('u.created_at', 'desc');

            $data = empty($filterData['no_pagination'])
                ? $query->paginate(20)
                : $query->get();

            if (! empty($filterData) && method_exists($data, 'appends')) {
                $data->appends($filterData);
            }

            return Response::buildSuccess(
                ['list' => $data],
                ResponseConst::HTTP_SUCCESS
            );
        } catch (Exception $e) {
            Log::error(
                message: $e->getMessage(),
                context: ['method' => __METHOD__]
            );

            return Response::buildErrorService($e->getMessage());
        }
    }

    /**
     * Get a single registered member by Better Auth user ID.
     */
    public function getByID(string $id): array
    {
        try {
            $data = DB::table(DatabaseConst::MEMBER().' as u')
                ->leftJoin(DatabaseConst::PROFILE().' as p', 'u.id', '=', 'p.user_id')
                ->leftJoin(DatabaseConst::OCCUPATION().' as o', 'p.occupation_id', '=', 'o.id')
                ->select(
                    'u.id',
                    'u.name',
                    'u.email',
                    'u.email_verified',
                    'u.image',
                    'u.is_onboard',
                    'u.is_mentor',
                    'u.created_at',
                    'u.updated_at',
                    'p.user_id as profile_user_id',
                    'p.username',
                    'p.occupation_id',
                    'o.name as occupation_name',
                    'p.job_level',
                    'p.institution',
                    'p.work_experience_years',
                    'p.province',
                    'p.regency',
                    'p.bio',
                    'p.skills',
                    'p.instagram',
                    'p.github',
                    'p.linkedin'
                )
                ->where('u.id', $id)
                ->first();

            return Response::buildSuccess(
                data: $data ? collect($data)->toArray() : []
            );
        } catch (Exception $e) {
            Log::error(
                message: $e->getMessage(),
                context: ['method' => __METHOD__]
            );

            return Response::buildErrorService($e->getMessage());
        }
    }

    /**
     * Get provinces and regencies from shared API regions JSON.
     *
     * @return array{provinces: array<string, string>, regenciesByProvince: array<string, array<int, string>>}
     */
    public function getRegions(): array
    {
        $path = base_path('../api/storage/files/data/daftar_wilayah_by_provinsi.json');
        if (! file_exists($path)) {
            return [
                'provinces' => [],
                'regenciesByProvince' => [],
            ];
        }

        $decoded = json_decode((string) file_get_contents($path), true);
        if (! is_array($decoded)) {
            return [
                'provinces' => [],
                'regenciesByProvince' => [],
            ];
        }

        $provinces = [];
        $regenciesByProvince = [];

        foreach ($decoded as $item) {
            $provinsi = $item['provinsi'] ?? null;
            if (! is_string($provinsi) || $provinsi === '') {
                continue;
            }

            $provinces[$provinsi] = $provinsi;
            $regencies = [];
            foreach ($item['kabupaten_kota'] ?? [] as $kab) {
                if (! empty($kab['nama'])) {
                    $regencies[] = $kab['nama'];
                }
            }
            sort($regencies);
            $regenciesByProvince[$provinsi] = $regencies;
        }

        ksort($provinces);

        return [
            'provinces' => $provinces,
            'regenciesByProvince' => $regenciesByProvince,
        ];
    }

    /**
     * Get active occupations as [id => name] options for select dropdowns.
     *
     * @return array<int, string>
     */
    public function getOccupationOptions(): array
    {
        try {
            return DB::table(DatabaseConst::OCCUPATION())
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('name')
                ->pluck('name', 'id')
                ->toArray();
        } catch (Exception $e) {
            Log::error(
                message: $e->getMessage(),
                context: ['method' => __METHOD__]
            );

            return [];
        }
    }

    /**
     * Update a registered member's account and profile information.
     */
    public function update(Request $data, string $id): array
    {
        $member = DB::table(DatabaseConst::MEMBER())->where('id', $id)->first();
        if (! $member) {
            return Response::buildErrorNotFound('Data member tidak ditemukan');
        }

        $profile = DB::table(DatabaseConst::PROFILE())->where('user_id', $id)->first();

        $rules = [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('user', 'email')->ignore($id, 'id')],
            'email_verified' => ['nullable', 'boolean'],
            'is_onboard' => ['nullable', 'boolean'],
            'is_mentor' => ['nullable', 'boolean'],
        ];

        if ($profile) {
            $rules = array_merge($rules, [
                'username' => ['nullable', 'string', 'min:3', 'max:30', 'regex:/^[a-z0-9_]+$/', Rule::unique('profiles', 'username')->ignore($id, 'user_id')],
                'occupation_id' => ['required', 'integer', 'exists:occupations,id'],
                'job_level' => ['nullable', Rule::in(array_keys(self::getJobLevels()))],
                'institution' => ['nullable', 'string', 'max:100'],
                'work_experience_years' => ['nullable', 'integer', 'min:0', 'max:255'],
                'province' => ['required', 'string', 'max:60'],
                'regency' => ['required', 'string', 'max:60'],
                'bio' => ['nullable', 'string', 'max:480'],
                'instagram' => ['nullable', 'string', 'max:60'],
                'github' => ['nullable', 'string', 'max:60'],
                'linkedin' => ['nullable', 'string', 'max:60'],
            ]);
        }

        $validator = Validator::make($data->all(), $rules);
        $validator->validate();

        DB::beginTransaction();

        try {
            DB::table(DatabaseConst::MEMBER())
                ->where('id', $id)
                ->update([
                    'name' => $data->input('name'),
                    'email' => $data->input('email'),
                    'email_verified' => $data->boolean('email_verified'),
                    'is_onboard' => $data->boolean('is_onboard'),
                    'is_mentor' => $data->boolean('is_mentor'),
                    'updated_at' => now(),
                ]);

            if ($profile) {
                $workExp = $data->input('work_experience_years');
                DB::table(DatabaseConst::PROFILE())
                    ->where('user_id', $id)
                    ->update([
                        'username' => $data->input('username') ?: null,
                        'occupation_id' => (int) $data->input('occupation_id'),
                        'job_level' => $data->input('job_level') ?: null,
                        'institution' => $data->input('institution') ?: null,
                        'work_experience_years' => ($workExp !== null && $workExp !== '') ? (int) $workExp : null,
                        'province' => $data->input('province'),
                        'regency' => $data->input('regency'),
                        'bio' => $data->input('bio') ?: null,
                        'instagram' => $data->input('instagram') ?: null,
                        'github' => $data->input('github') ?: null,
                        'linkedin' => $data->input('linkedin') ?: null,
                        'updated_at' => now(),
                    ]);
            }

            DB::commit();

            return Response::buildSuccess(
                message: ResponseConst::SUCCESS_MESSAGE_UPDATED
            );
        } catch (Exception $e) {
            DB::rollback();

            Log::error(
                message: $e->getMessage(),
                context: ['method' => __METHOD__]
            );

            return Response::buildErrorService($e->getMessage());
        }
    }

    /**
     * Toggle mentor status for a registered member.
     */
    public function toggleMentor(string $id): array
    {
        $member = DB::table(DatabaseConst::MEMBER())->where('id', $id)->first();
        if (! $member) {
            return Response::buildErrorNotFound('Data member tidak ditemukan');
        }

        $newStatus = ! (bool) $member->is_mentor;

        DB::beginTransaction();

        try {
            DB::table(DatabaseConst::MEMBER())
                ->where('id', $id)
                ->update([
                    'is_mentor' => $newStatus,
                    'updated_at' => now(),
                ]);

            DB::commit();

            return Response::buildSuccess(
                data: ['is_mentor' => $newStatus],
                message: $newStatus
                    ? 'Member berhasil ditandai sebagai Mentor'
                    : 'Status Mentor member berhasil dihapus'
            );
        } catch (Exception $e) {
            DB::rollback();

            Log::error(
                message: $e->getMessage(),
                context: ['method' => __METHOD__]
            );

            return Response::buildErrorService($e->getMessage());
        }
    }

    /**
     * Delete a registered member from Better Auth user table (cascades to profiles/sessions/accounts).
     */
    public function delete(string $id): array
    {
        DB::beginTransaction();

        try {
            $delete = DB::table(DatabaseConst::MEMBER())
                ->where('id', $id)
                ->delete();

            if (! $delete) {
                DB::rollback();
                throw new Exception('FAILED DELETE DATA');
            }

            DB::commit();

            return Response::buildSuccess(
                message: ResponseConst::SUCCESS_MESSAGE_DELETED
            );
        } catch (Exception $e) {
            DB::rollback();

            Log::error(
                message: $e->getMessage(),
                context: ['method' => __METHOD__]
            );

            return Response::buildErrorService($e->getMessage());
        }
    }
}
