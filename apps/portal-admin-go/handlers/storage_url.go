package handlers

import (
	"strings"
	"time"

	"go.laravel.com/config"
	"go.laravel.com/storage"
	"go.laravel.com/web"
)

func resolveS3Disk(r *web.Request) *storage.Disk {
	cfg := config.From(r)
	if cfg.Filesystems.Default == "s3" {
		return storage.From(r)
	}
	if _, hasS3 := cfg.Filesystems.Disks["s3"]; hasS3 {
		return storage.Use("s3")
	}
	return storage.Use("public")
}

func resolveStorageDisplayURL(r *web.Request, raw *string, prefix string) *string {
	if raw == nil {
		return nil
	}
	trimmed := strings.TrimSpace(*raw)
	if trimmed == "" {
		return nil
	}

	key := ""
	if strings.HasPrefix(trimmed, prefix+"/") {
		key = trimmed
	} else if _, after, found := strings.Cut(trimmed, "/"+prefix+"/"); found {
		key = prefix + "/" + after
	}

	if key == "" {
		return &trimmed
	}

	disk := resolveS3Disk(r)
	if signed, err := disk.TemporaryURL(r, key, 15*time.Minute); err == nil && signed != "" {
		return &signed
	}
	return &trimmed
}
