<?php

use App\Constants\ResponseConst;
use App\Constants\UserConst;
use App\Models\User;
use App\Usecase\Admin\MemberUsecase;
use App\Usecase\Admin\SidebarMenuUsecase;
use Illuminate\Pagination\LengthAwarePaginator;

test('guest cannot access member management index', function () {
    $this->get(route('admin.members.index'))
        ->assertRedirect(route('login'));
});

test('non-superadmin cannot access member management index', function () {
    $user = User::factory()->make(['id' => 2, 'access_type' => 2]);

    $this->actingAs($user)
        ->get(route('admin.members.index'))
        ->assertForbidden();
});

test('authenticated superadmin can view member index', function () {
    $user = User::factory()->make(['id' => 1, 'access_type' => UserConst::SUPERADMIN]);

    $member = (object) [
        'id' => 'member-uuid-1',
        'name' => 'Budi Santoso',
        'email' => 'budi@example.com',
        'email_verified' => true,
        'image' => null,
        'is_onboard' => true,
        'is_mentor' => true,
        'created_at' => now()->toDateTimeString(),
        'updated_at' => now()->toDateTimeString(),
        'profile_user_id' => 'member-uuid-1',
        'username' => 'budi_dev',
        'occupation_id' => 1,
        'occupation_name' => 'Software Engineer',
        'job_level' => 'medior',
        'institution' => 'Pasuruan Tech',
        'work_experience_years' => 3,
        'province' => 'Jawa Timur',
        'regency' => 'Kabupaten Pasuruan',
        'bio' => 'Backend developer',
        'instagram' => 'budi',
        'github' => 'budidev',
        'linkedin' => 'budi-santoso',
    ];

    $paginator = new LengthAwarePaginator([$member], 1, 20);

    $this->mock(SidebarMenuUsecase::class, function ($mock) {
        $mock->shouldReceive('getGroupKeys')->andReturn(['utama']);
        $mock->shouldReceive('getMenusForSidebar')->andReturn(['success' => true, 'data' => []]);
    });

    $this->mock(MemberUsecase::class, function ($mock) use ($paginator) {
        $mock->shouldReceive('getAll')
            ->once()
            ->with(['keywords' => null, 'is_onboard' => null, 'province' => null, 'regency' => null])
            ->andReturn([
                'success' => true,
                'data' => ['list' => $paginator],
            ]);

        $mock->shouldReceive('getRegions')
            ->once()
            ->andReturn([
                'provinces' => ['JAWA TIMUR' => 'JAWA TIMUR'],
                'regenciesByProvince' => ['JAWA TIMUR' => ['KAB. PASURUAN', 'KOTA PASURUAN']],
            ]);
    });

    $this->actingAs($user)
        ->get(route('admin.members.index'))
        ->assertSuccessful()
        ->assertSee('Budi Santoso')
        ->assertSee('budi@example.com')
        ->assertSee('@budi_dev')
        ->assertSee('/profile/budi_dev')
        ->assertSee('Medior')
        ->assertSee('3 tahun pengalaman')
        ->assertSee('Aktif');
});

test('authenticated superadmin can view member detail', function () {
    $user = User::factory()->make(['id' => 1, 'access_type' => UserConst::SUPERADMIN]);

    $this->mock(SidebarMenuUsecase::class, function ($mock) {
        $mock->shouldReceive('getGroupKeys')->andReturn(['utama']);
        $mock->shouldReceive('getMenusForSidebar')->andReturn(['success' => true, 'data' => []]);
    });

    $this->mock(MemberUsecase::class, function ($mock) {
        $mock->shouldReceive('getByID')
            ->once()
            ->with('member-uuid-1')
            ->andReturn([
                'success' => true,
                'data' => [
                    'id' => 'member-uuid-1',
                    'name' => 'Budi Santoso',
                    'email' => 'budi@example.com',
                    'email_verified' => true,
                    'image' => null,
                    'is_onboard' => true,
                    'is_mentor' => false,
                    'created_at' => now()->toDateTimeString(),
                    'updated_at' => now()->toDateTimeString(),
                    'profile_user_id' => 'member-uuid-1',
                    'username' => 'budi_dev',
                    'occupation_id' => 1,
                    'occupation_name' => 'Software Engineer',
                    'job_level' => 'medior',
                    'institution' => 'Pasuruan Tech',
                    'work_experience_years' => 3,
                    'province' => 'Jawa Timur',
                    'regency' => 'Kabupaten Pasuruan',
                    'bio' => 'Backend developer',
                    'instagram' => 'budi',
                    'github' => 'budidev',
                    'linkedin' => 'budi-santoso',
                ],
            ]);
    });

    $this->actingAs($user)
        ->get(route('admin.members.detail', 'member-uuid-1'))
        ->assertSuccessful()
        ->assertSee('Detail Data Member')
        ->assertSee('Budi Santoso')
        ->assertSee('Software Engineer')
        ->assertSee('Tandai Sebagai Mentor');
});

test('authenticated superadmin can toggle member mentor status', function () {
    $user = User::factory()->make(['id' => 1, 'access_type' => UserConst::SUPERADMIN]);

    $this->mock(MemberUsecase::class, function ($mock) {
        $mock->shouldReceive('toggleMentor')
            ->once()
            ->with('member-uuid-1')
            ->andReturn([
                'success' => true,
                'data' => ['is_mentor' => true],
                'message' => 'Member berhasil ditandai sebagai Mentor',
            ]);
    });

    $this->actingAs($user)
        ->post(route('admin.members.toggleMentor', 'member-uuid-1'))
        ->assertRedirect(route('admin.members.detail', 'member-uuid-1'))
        ->assertSessionHas('success', 'Member berhasil ditandai sebagai Mentor');
});

test('authenticated superadmin can update and delete member', function () {
    $user = User::factory()->make(['id' => 1, 'access_type' => UserConst::SUPERADMIN]);

    $this->mock(MemberUsecase::class, function ($mock) {
        $mock->shouldReceive('update')
            ->once()
            ->andReturn([
                'success' => true,
                'message' => ResponseConst::SUCCESS_MESSAGE_UPDATED,
            ]);

        $mock->shouldReceive('delete')
            ->once()
            ->with('member-uuid-1')
            ->andReturn([
                'success' => true,
                'message' => ResponseConst::SUCCESS_MESSAGE_DELETED,
            ]);
    });

    $this->actingAs($user)
        ->post(route('admin.members.doUpdate', 'member-uuid-1'), [
            'name' => 'Budi Updated',
            'email' => 'budi@example.com',
        ])
        ->assertRedirect(route('admin.members.index'))
        ->assertSessionHas('success', ResponseConst::SUCCESS_MESSAGE_UPDATED);

    $this->actingAs($user)
        ->delete(route('admin.members.delete', 'member-uuid-1'))
        ->assertRedirect(route('admin.members.index'))
        ->assertSessionHas('success', ResponseConst::SUCCESS_MESSAGE_DELETED);
});
