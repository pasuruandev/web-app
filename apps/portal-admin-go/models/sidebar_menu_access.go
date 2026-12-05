package models

import "time"

type SidebarMenuAccess struct {
	ID            int64      `json:"id"`
	SidebarMenuID int64      `json:"sidebar_menu_id"`
	AccessType    int        `json:"access_type"`
	CreatedBy     *int64     `json:"created_by"`
	CreatedAt     *time.Time `json:"created_at"`
}

func (SidebarMenuAccess) TableName() string {
	return "sidebar_menu_accesses"
}
