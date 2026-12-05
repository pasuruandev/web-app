package models

import "time"

type SidebarMenuGroup struct {
	ID        int64      `json:"id"`
	Key       string     `json:"key"`
	Label     string     `json:"label"`
	Color     string     `json:"color" db:",default"`
	SortOrder int        `json:"sort_order" db:",default"`
	CreatedAt *time.Time `json:"created_at"`
	UpdatedAt *time.Time `json:"updated_at"`
}
