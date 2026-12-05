<?php

namespace App\Http\Controllers\Admin;

use App\Constants\ResponseConst;
use App\Http\Controllers\Controller;
use App\Usecase\Admin\MemberUsecase;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class MemberController extends Controller
{
    protected array $page = [
        'route' => 'members',
        'title' => 'Member',
    ];

    protected string $baseRedirect;

    public function __construct(
        protected MemberUsecase $usecase
    ) {
        $this->baseRedirect = 'admin/'.$this->page['route'];
    }

    public function index(Request $request): View|Response
    {
        $data = $this->usecase->getAll([
            'keywords' => $request->get('keywords'),
            'is_onboard' => $request->get('is_onboard'),
            'province' => $request->get('province'),
            'regency' => $request->get('regency'),
        ]);
        $data = $data['data']['list'] ?? [];
        $regions = $this->usecase->getRegions();

        return view('_admin.members.index', [
            'data' => $data,
            'page' => $this->page,
            'keywords' => $request->get('keywords'),
            'is_onboard' => $request->get('is_onboard'),
            'province' => $request->get('province'),
            'regency' => $request->get('regency'),
            'provinces' => $regions['provinces'],
            'regenciesByProvince' => $regions['regenciesByProvince'],
            'jobLevels' => MemberUsecase::getJobLevels(),
        ]);
    }

    public function detail(string $id): View|RedirectResponse|Response
    {
        $data = $this->usecase->getByID($id);

        if (empty($data['data'])) {
            return redirect()
                ->intended($this->baseRedirect)
                ->with('error', ResponseConst::DEFAULT_ERROR_MESSAGE);
        }

        return view('_admin.members.detail', [
            'data' => (object) $data['data'],
            'page' => $this->page,
            'jobLevels' => MemberUsecase::getJobLevels(),
        ]);
    }

    public function update(string $id): View|RedirectResponse|Response
    {
        $data = $this->usecase->getByID($id);

        if (empty($data['data'])) {
            return redirect()
                ->intended($this->baseRedirect)
                ->with('error', ResponseConst::DEFAULT_ERROR_MESSAGE);
        }

        return view('_admin.members.update', [
            'data' => (object) $data['data'],
            'memberId' => $id,
            'page' => $this->page,
            'occupations' => $this->usecase->getOccupationOptions(),
            'jobLevels' => MemberUsecase::getJobLevels(),
        ]);
    }

    public function doUpdate(string $id, Request $request): RedirectResponse
    {
        $process = $this->usecase->update(
            data: $request,
            id: $id,
        );

        if ($process['success']) {
            return redirect()
                ->route('admin.members.index')
                ->with('success', ResponseConst::SUCCESS_MESSAGE_UPDATED);
        }

        return redirect()
            ->back()
            ->withInput()
            ->with('error', $process['message'] ?? ResponseConst::DEFAULT_ERROR_MESSAGE);
    }

    public function toggleMentor(string $id): RedirectResponse
    {
        $process = $this->usecase->toggleMentor(id: $id);

        if ($process['success']) {
            return redirect()
                ->route('admin.members.detail', $id)
                ->with('success', $process['message'] ?? ResponseConst::SUCCESS_MESSAGE_UPDATED);
        }

        return redirect()
            ->route('admin.members.detail', $id)
            ->with('error', $process['message'] ?? ResponseConst::DEFAULT_ERROR_MESSAGE);
    }

    public function delete(string $id): RedirectResponse
    {
        $process = $this->usecase->delete(id: $id);

        if ($process['success']) {
            return redirect()
                ->route('admin.members.index')
                ->with('success', ResponseConst::SUCCESS_MESSAGE_DELETED);
        }

        return redirect()
            ->route('admin.members.index')
            ->with('error', $process['message'] ?? ResponseConst::DEFAULT_ERROR_MESSAGE);
    }
}
