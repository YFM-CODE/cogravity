<?php

namespace App\Http\Controllers;

use App\Enums\StatusDrafPersetujuanEnum;
use App\Helpers\FileHelper;
use App\Http\Requests\EditDrafAgenRequest;
use App\Http\Requests\IndexChatAgenRequest;
use App\Http\Requests\KirimPesanAgenRequest;
use App\Http\Requests\PinSesiAgenRequest;
use App\Http\Requests\PutuskanDrafAgenRequest;
use App\Http\Requests\UbahJudulSesiAgenRequest;
use App\Http\Requests\UbahModeSesiAgenRequest;
use App\Http\Resources\DrafPersetujuanAgenResource;
use App\Http\Resources\SesiObrolanAgenResource;
use App\Interfaces\ChatAgenHandlerInterface;
use App\Interfaces\DrafPersetujuanAgenInterface;
use App\Interfaces\SesiObrolanAgenInterface;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ChatAgenController extends Controller
{
    public function __construct(
        private readonly SesiObrolanAgenInterface $sesiRepository,
        private readonly DrafPersetujuanAgenInterface $drafRepository,
        private readonly ChatAgenHandlerInterface $chatAgenHandler,
    ) {}

    public function index(IndexChatAgenRequest $request): InertiaResponse
    {
        $filters = $request->validated();
        $perPage = (int) ($filters['per_page'] ?? 30);
        $modeDiminta = $filters['mode'] ?? null;
        $peranFilter = $filters['peran_agen'] ?? 'semua';

        $daftarSesi = $this->sesiRepository->getDaftarRingkas($filters, $perPage);

        $sesiAktif = null;
        if ($modeDiminta !== 'baru') {
            if (! empty($filters['sesi'])) {
                $sesiAktif = $this->sesiRepository->findWithPesan((string) $filters['sesi']);
            }

            if (! $sesiAktif) {
                $sesiAktif = $this->sesiRepository->findTerbaru($peranFilter);
            }
        }

        $modeEfektif = $sesiAktif ? 'aktif' : 'baru';

        $notifikasiMenunggu = $this->drafRepository->getByStatus(
            StatusDrafPersetujuanEnum::MENUNGGU->value,
        );
        $notifikasiArsip = $this->drafRepository->getArsip();

        return Inertia::render('Agen/ChatAgen', [
            'mode' => $modeEfektif,
            'filterPeran' => $peranFilter,
            'filterPencarian' => (string) ($filters['search'] ?? ''),
            'daftarSesi' => SesiObrolanAgenResource::collection($daftarSesi)->resolve(),
            'sesiAktif' => $sesiAktif
                ? SesiObrolanAgenResource::make($sesiAktif)->resolve()
                : null,
            'notifikasiMenunggu' => DrafPersetujuanAgenResource::collection($notifikasiMenunggu)->resolve(),
            'notifikasiArsip' => DrafPersetujuanAgenResource::collection($notifikasiArsip)->resolve(),
        ]);
    }

    public function kirimPesan(KirimPesanAgenRequest $request): RedirectResponse
    {
        DB::beginTransaction();

        try {
            $hasil = $this->chatAgenHandler->kirimPesan(
                idUser: Auth::id(),
                payload: $request->validated(),
                lampiran: $request->file('lampiran'),
            );

            DB::commit();

            return redirect()->to('/agen?sesi='.$hasil['sesi']->id);
        } catch (\Throwable $e) {
            DB::rollBack();

            throw $e;
        }
    }

    public function ubahJudul(UbahJudulSesiAgenRequest $request, string $id): RedirectResponse
    {
        DB::beginTransaction();

        try {
            $this->sesiRepository->update($id, [
                'judul' => trim((string) $request->validated('judul')),
            ]);

            DB::commit();

            return back();
        } catch (\Throwable $e) {
            DB::rollBack();

            throw $e;
        }
    }

    public function pinSesi(PinSesiAgenRequest $request, string $id): RedirectResponse
    {
        DB::beginTransaction();

        try {
            $this->sesiRepository->update($id, [
                'disematkan' => (bool) $request->validated('disematkan'),
            ]);

            DB::commit();

            return back();
        } catch (\Throwable $e) {
            DB::rollBack();

            throw $e;
        }
    }

    public function hapusSesi(string $id): RedirectResponse
    {
        DB::beginTransaction();

        try {
            $this->sesiRepository->delete($id);

            DB::commit();

            return redirect()->to('/agen');
        } catch (\Throwable $e) {
            DB::rollBack();

            throw $e;
        }
    }

    public function ubahMode(UbahModeSesiAgenRequest $request, string $id): RedirectResponse
    {
        DB::beginTransaction();

        try {
            $this->sesiRepository->update($id, [
                'mode_persetujuan' => $request->validated('mode_persetujuan'),
            ]);

            DB::commit();

            return back();
        } catch (\Throwable $e) {
            DB::rollBack();

            throw $e;
        }
    }

    public function editDraf(EditDrafAgenRequest $request, string $id): RedirectResponse
    {
        DB::beginTransaction();

        try {
            $this->chatAgenHandler->editDraf(
                idDraf: $id,
                data: $request->validated(),
            );

            DB::commit();

            return back();
        } catch (\Throwable $e) {
            DB::rollBack();

            throw $e;
        }
    }

    public function putuskanDraf(PutuskanDrafAgenRequest $request, string $id): RedirectResponse
    {
        DB::beginTransaction();

        try {
            $this->chatAgenHandler->putuskanDraf(
                idDraf: $id,
                status: (string) $request->validated('status'),
            );

            DB::commit();

            return back();
        } catch (\Throwable $e) {
            DB::rollBack();

            throw $e;
        }
    }

    public function lampiran(string $berkas): BinaryFileResponse
    {
        try {
            $baseDir = Storage::disk('media')->path('chat-agen');
            $safePath = FileHelper::resolveSafePath($baseDir, $berkas);
        } catch (\InvalidArgumentException) {
            abort(404);
        }

        return response()->file($safePath);
    }
}
