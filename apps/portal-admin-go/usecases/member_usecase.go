package usecases

import (
	"context"
	"encoding/json"
	"os"
	"sort"
	"strings"

	"go.laravel.com/pagination"

	"app/models"
	"app/repositories/sql"
)

type RegionsData struct {
	Provinces           []string
	RegenciesByProvince map[string][]string
}

type MemberUsecase struct {
	repo sql.MemberRepository
}

func NewMemberUsecase(repo sql.MemberRepository) *MemberUsecase {
	return &MemberUsecase{repo: repo}
}

func DefaultMemberUsecase() *MemberUsecase {
	return NewMemberUsecase(sql.NewMemberRepository())
}

func (u *MemberUsecase) List(
	ctx context.Context,
	filters sql.MemberFilters,
	page pagination.Page,
) (*pagination.Paginator[models.Member], error) {
	filters.Keywords = strings.TrimSpace(filters.Keywords)
	filters.IsOnboard = strings.TrimSpace(filters.IsOnboard)
	filters.Province = strings.TrimSpace(filters.Province)
	filters.Regency = strings.TrimSpace(filters.Regency)

	return u.repo.Paginate(ctx, filters, page)
}

func (u *MemberUsecase) FindByID(ctx context.Context, id string) (models.Member, error) {
	return u.repo.FindByID(ctx, id)
}

func (u *MemberUsecase) ListActiveOccupations(ctx context.Context) ([]models.OccupationOption, error) {
	return u.repo.ListActiveOccupations(ctx)
}

func (u *MemberUsecase) Update(ctx context.Context, id string, hasProfile bool, data sql.UpdateMemberData) error {
	return u.repo.Update(ctx, id, hasProfile, data)
}

func (u *MemberUsecase) ToggleMentor(ctx context.Context, id string) (bool, error) {
	return u.repo.ToggleMentor(ctx, id)
}

func (u *MemberUsecase) Delete(ctx context.Context, id string) error {
	return u.repo.Delete(ctx, id)
}

type rawRegion struct {
	Provinsi      string `json:"provinsi"`
	KabupatenKota []struct {
		Nama string `json:"nama"`
	} `json:"kabupaten_kota"`
}

func (u *MemberUsecase) GetRegions() RegionsData {
	result := RegionsData{
		Provinces:           []string{},
		RegenciesByProvince: map[string][]string{},
	}

	candidates := []string{
		"../api/storage/files/data/daftar_wilayah_by_provinsi.json",
		"../../../api/storage/files/data/daftar_wilayah_by_provinsi.json",
	}

	var raw []byte
	for _, path := range candidates {
		data, err := os.ReadFile(path)
		if err == nil {
			raw = data
			break
		}
	}
	if len(raw) == 0 {
		return result
	}

	var decoded []rawRegion
	if err := json.Unmarshal(raw, &decoded); err != nil {
		return result
	}

	for _, item := range decoded {
		prov := strings.TrimSpace(item.Provinsi)
		if prov == "" {
			continue
		}
		result.Provinces = append(result.Provinces, prov)

		regs := make([]string, 0, len(item.KabupatenKota))
		for _, kab := range item.KabupatenKota {
			nama := strings.TrimSpace(kab.Nama)
			if nama != "" {
				regs = append(regs, nama)
			}
		}
		sort.Strings(regs)
		result.RegenciesByProvince[prov] = regs
	}

	sort.Strings(result.Provinces)
	return result
}
