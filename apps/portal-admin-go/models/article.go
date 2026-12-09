package models

import "time"

type ArticleCategory struct {
	ID            int64     `json:"id"`
	Slug          string    `json:"slug"`
	Name          string    `json:"name"`
	SortOrder     int       `json:"sort_order"`
	IsActive      bool      `json:"is_active"`
	ArticlesCount int64     `json:"articles_count" db:"-"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

type ArticleCategoryOption struct {
	ID       int64  `json:"id"`
	Slug     string `json:"slug"`
	Name     string `json:"name"`
	IsActive bool   `json:"is_active"`
}

type ArticleMemberOption struct {
	ID       string  `json:"id"`
	Name     string  `json:"name"`
	Username *string `json:"username"`
	Email    string  `json:"email"`
}

type ArticleStatusOption struct {
	Value string `json:"value"`
	Label string `json:"label"`
}

func ArticleStatusOptions() []ArticleStatusOption {
	return []ArticleStatusOption{
		{Value: "published", Label: "Published"},
		{Value: "waiting_acceptance", Label: "Waiting Acceptance"},
		{Value: "draft", Label: "Draft"},
		{Value: "archived", Label: "Archived"},
	}
}

type Article struct {
	ID           int64     `json:"id"`
	Title        string    `json:"title"`
	Summary      string    `json:"summary"`
	URL          string    `json:"url"`
	CategoryID   int64     `json:"category_id"`
	CategoryName string    `json:"category_name" db:"-"`
	AuthorName   string    `json:"author_name"`
	Status       string    `json:"status"`
	UserID       *string   `json:"user_id"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}
