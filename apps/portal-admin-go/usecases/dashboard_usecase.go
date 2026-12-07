package usecases

import (
	"context"
	"fmt"
	"sort"
	"strings"
	"time"

	"go.laravel.com/date"

	"app/models"
	"app/repositories/sql"
)

type DashboardUsecase struct {
	repo sql.DashboardRepository
}

func NewDashboardUsecase(repo sql.DashboardRepository) *DashboardUsecase {
	return &DashboardUsecase{repo: repo}
}

func DefaultDashboardUsecase() *DashboardUsecase {
	return NewDashboardUsecase(sql.NewDashboardRepository())
}

func (u *DashboardUsecase) GetDashboardData(ctx context.Context) (models.DashboardData, error) {
	now := date.Now(ctx)
	today := now.Format("2006-01-02")
	since30d := startOfDay(now.AddDate(0, 0, -29))
	since90d := startOfDay(now.AddDate(0, -2, 1-now.Day()))

	kpi, err := u.repo.GetKPI(ctx, today, since30d)
	if err != nil {
		return models.DashboardData{}, err
	}

	growthRows, err := u.repo.ListMemberGrowthRows(ctx, since90d)
	if err != nil {
		return models.DashboardData{}, err
	}

	eventRows, err := u.repo.ListEventSummaryRows(ctx)
	if err != nil {
		return models.DashboardData{}, err
	}

	topRegencies, err := u.repo.ListTopRegencies(ctx, 5)
	if err != nil {
		return models.DashboardData{}, err
	}

	topOccupations, err := u.repo.ListTopOccupations(ctx, 5)
	if err != nil {
		return models.DashboardData{}, err
	}

	upcomingEvents, err := u.repo.ListUpcomingEvents(ctx, today, 6)
	if err != nil {
		return models.DashboardData{}, err
	}

	recentEvents, err := u.repo.ListRecentEvents(ctx, today, 6)
	if err != nil {
		return models.DashboardData{}, err
	}

	recentMembers, err := u.repo.ListRecentMembers(ctx, 8)
	if err != nil {
		return models.DashboardData{}, err
	}

	return models.DashboardData{
		KPI:            kpi,
		MemberGrowth:   buildMemberGrowthSeries(now, growthRows),
		EventCategory:  buildEventCategoryStats(eventRows, today),
		TopRegencies:   nonNilSlice(topRegencies),
		TopOccupations: nonNilSlice(topOccupations),
		UpcomingEvents: nonNilSlice(upcomingEvents),
		RecentEvents:   nonNilSlice(recentEvents),
		RecentMembers:  nonNilSlice(recentMembers),
		GeneratedAt:    now.Format(time.RFC3339),
	}, nil
}

func startOfDay(t time.Time) time.Time {
	return time.Date(t.Year(), t.Month(), t.Day(), 0, 0, 0, 0, t.Location())
}

func buildMemberGrowthSeries(now time.Time, rows []sql.MemberGrowthRow) map[string][]models.DashboardChartPoint {
	loc := now.Location()

	// 7d: last 7 daily buckets
	series7d := make([]models.DashboardChartPoint, 7)
	index7d := make(map[string]int, 7)
	for i := 0; i < 7; i++ {
		day := now.AddDate(0, 0, i-6)
		key := day.Format("2006-01-02")
		index7d[key] = i
		series7d[i] = models.DashboardChartPoint{
			Period: day.Format("02 Jan"),
		}
	}

	// 30d: 4 weekly buckets covering last 28 days (plus up to 30d in first bucket)
	todayStart := startOfDay(now)
	series30d := []models.DashboardChartPoint{
		{Period: "Minggu 1"},
		{Period: "Minggu 2"},
		{Period: "Minggu 3"},
		{Period: "Minggu 4"},
	}

	// 90d: last 3 calendar months
	series90d := make([]models.DashboardChartPoint, 3)
	index90d := make(map[string]int, 3)
	for i := 0; i < 3; i++ {
		m := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, loc).AddDate(0, i-2, 0)
		key := m.Format("2006-01")
		index90d[key] = i
		series90d[i] = models.DashboardChartPoint{
			Period: fmt.Sprintf("%s %d", shortIndonesianMonth(m.Month()), m.Year()%100),
		}
	}

	for _, row := range rows {
		localTime := row.CreatedAt.In(loc)
		dayKey := localTime.Format("2006-01-02")
		if idx, ok := index7d[dayKey]; ok {
			series7d[idx].Members++
			if row.IsOnboard {
				series7d[idx].Onboarded++
			}
		}

		daysAgo := int(todayStart.Sub(startOfDay(localTime)).Hours() / 24)
		if daysAgo >= 0 && daysAgo < 30 {
			bucket := 3 - (daysAgo / 7)
			if bucket < 0 {
				bucket = 0
			}
			series30d[bucket].Members++
			if row.IsOnboard {
				series30d[bucket].Onboarded++
			}
		}

		monthKey := localTime.Format("2006-01")
		if idx, ok := index90d[monthKey]; ok {
			series90d[idx].Members++
			if row.IsOnboard {
				series90d[idx].Onboarded++
			}
		}
	}

	return map[string][]models.DashboardChartPoint{
		"7d":  series7d,
		"30d": series30d,
		"90d": series90d,
	}
}

func shortIndonesianMonth(m time.Month) string {
	switch m {
	case time.January:
		return "Jan"
	case time.February:
		return "Feb"
	case time.March:
		return "Mar"
	case time.April:
		return "Apr"
	case time.May:
		return "Mei"
	case time.June:
		return "Jun"
	case time.July:
		return "Jul"
	case time.August:
		return "Agu"
	case time.September:
		return "Sep"
	case time.October:
		return "Okt"
	case time.November:
		return "Nov"
	case time.December:
		return "Des"
	default:
		return m.String()[:3]
	}
}

func buildEventCategoryStats(rows []sql.EventSummaryRow, today string) []models.EventCategoryStat {
	byCategory := make(map[string]*models.EventCategoryStat)
	for _, opt := range models.EventCategoryOptions() {
		byCategory[opt.Value] = &models.EventCategoryStat{Category: opt.Value}
	}

	for _, row := range rows {
		cat := strings.TrimSpace(row.Category)
		if cat == "" {
			cat = "Lainnya"
		}
		stat, ok := byCategory[cat]
		if !ok {
			stat = &models.EventCategoryStat{Category: cat}
			byCategory[cat] = stat
		}
		stat.Total++

		compareDate := strings.TrimSpace(row.Date)
		if row.EndDate != nil && strings.TrimSpace(*row.EndDate) != "" {
			compareDate = strings.TrimSpace(*row.EndDate)
		}
		if compareDate >= today {
			stat.Upcoming++
		} else {
			stat.Completed++
		}
	}

	result := make([]models.EventCategoryStat, 0, len(byCategory))
	for _, stat := range byCategory {
		result = append(result, *stat)
	}
	sort.Slice(result, func(i, j int) bool {
		if result[i].Total != result[j].Total {
			return result[i].Total > result[j].Total
		}
		return result[i].Category < result[j].Category
	})
	return result
}

func nonNilSlice[T any](items []T) []T {
	if items == nil {
		return []T{}
	}
	return items
}
