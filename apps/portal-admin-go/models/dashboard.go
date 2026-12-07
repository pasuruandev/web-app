package models

type DashboardKPI struct {
	TotalMembers     int `json:"total_members"`
	OnboardedMembers int `json:"onboarded_members"`
	VerifiedMembers  int `json:"verified_members"`
	TotalMentors     int `json:"total_mentors"`
	NewMembers30d    int `json:"new_members_30d"`
	TotalEvents      int `json:"total_events"`
	UpcomingEvents   int `json:"upcoming_events"`
	CompletedEvents  int `json:"completed_events"`
	OnlineEvents     int `json:"online_events"`
	OfflineEvents    int `json:"offline_events"`
	TotalSpeakers    int `json:"total_speakers"`
}

type DashboardChartPoint struct {
	Period    string `json:"period"`
	Members   int    `json:"members"`
	Onboarded int    `json:"onboarded"`
}

type EventCategoryStat struct {
	Category  string `json:"category"`
	Total     int    `json:"total"`
	Upcoming  int    `json:"upcoming"`
	Completed int    `json:"completed"`
}

type DistributionItem struct {
	Name  string `json:"name"`
	Count int64  `json:"count"`
}

type DashboardData struct {
	KPI            DashboardKPI                     `json:"kpi"`
	MemberGrowth   map[string][]DashboardChartPoint `json:"member_growth"`
	EventCategory  []EventCategoryStat              `json:"event_categories"`
	TopRegencies   []DistributionItem               `json:"top_regencies"`
	TopOccupations []DistributionItem               `json:"top_occupations"`
	UpcomingEvents []Event                          `json:"upcoming_events"`
	RecentEvents   []Event                          `json:"recent_events"`
	RecentMembers  []Member                         `json:"recent_members"`
	GeneratedAt    string                           `json:"generated_at"`
}
