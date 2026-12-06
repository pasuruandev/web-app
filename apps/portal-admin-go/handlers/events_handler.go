package handlers

import (
	"encoding/json"
	"os"
	"strconv"
	"strings"
	"time"

	"go.laravel.com/config"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/storage"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
	"app/repositories/sql"
	"app/usecases"
)

type EventHandler struct {
	eventUsecase *usecases.EventUsecase
}

func NewEventHandler(eventUsecase *usecases.EventUsecase) *EventHandler {
	return &EventHandler{eventUsecase: eventUsecase}
}

type EventFilters struct {
	Keywords string `json:"keywords"`
	Category string `json:"category"`
	Status   string `json:"status"`
}

type EventSpeakerInput struct {
	UserID string  `json:"user_id"`
	Role   *string `json:"role"`
	Topic  *string `json:"topic"`
}

type EventFormInput struct {
	Slug              string              `json:"slug"`
	Title             string              `json:"title"`
	Category          string              `json:"category"`
	Date              string              `json:"date"`
	EndDate           *string             `json:"end_date"`
	StartTime         *string             `json:"start_time"`
	EndTime           *string             `json:"end_time"`
	Location          string              `json:"location"`
	Address           *string             `json:"address"`
	IsOnline          bool                `json:"is_online"`
	Description       string              `json:"description"`
	LongDescription   *string             `json:"long_description"`
	Benefits          *string             `json:"benefits"`
	Notes             *string             `json:"notes"`
	Speakers          []EventSpeakerInput `json:"speakers"`
	SpeakersJSON      string              `json:"speakers_json"`
	Agenda            *string             `json:"agenda"`
	Partners          *string             `json:"partners"`
	Banner            *web.Upload         `json:"banner"`
	RemoveBanner      bool                `json:"remove_banner"`
	BannerFit         *string             `json:"banner_fit"`
	Hashtag           *string             `json:"hashtag"`
	Organizer         *string             `json:"organizer"`
	Fee               *int                `json:"fee"`
	RegistrationLabel *string             `json:"registration_label"`
	RegistrationURL   *string             `json:"registration_url"`
	eventID           int64
}

func (f *EventFormInput) Rules() validation.Rules {
	slugUnique := rule.Unique("events", "slug")
	if f.eventID > 0 {
		slugUnique = slugUnique.WhereGroup(func(q *db.Query) *db.Query {
			return q.Where("id", "!=", f.eventID)
		})
	}

	return validation.For(f,
		rule.Field(&f.Slug, rule.Required, rule.Max(150), rule.Regex(`^[a-z0-9-]+$`), slugUnique),
		rule.Field(&f.Title, rule.Required, rule.Max(255)),
		rule.Field(&f.Category, rule.Required, rule.In("Tech Meetup", "Workshop", "Tech Talk", "Sharing Session", "Hackathon", "Community Gathering")),
		rule.Field(&f.Date, rule.Required, rule.Max(10)),
		rule.Field(&f.EndDate, rule.Max(10)),
		rule.Field(&f.StartTime, rule.Max(10)),
		rule.Field(&f.EndTime, rule.Max(10)),
		rule.Field(&f.Location, rule.Required, rule.Max(255)),
		rule.Field(&f.Address, rule.Max(500)),
		rule.Field(&f.Description, rule.Required, rule.Max(500)),
		rule.Field(&f.Banner, rule.When(f.Banner != nil, rule.Image, rule.Max(5120))),
		rule.Field(&f.BannerFit, rule.When(
			f.BannerFit != nil && strings.TrimSpace(*f.BannerFit) != "",
			rule.In("cover", "poster"),
		)),
		rule.Field(&f.Hashtag, rule.Max(100)),
		rule.Field(&f.Organizer, rule.Max(150)),
		rule.Field(&f.Fee, rule.When(f.Fee != nil, rule.Min(0))),
		rule.Field(&f.RegistrationLabel, rule.Max(120)),
		rule.Field(&f.RegistrationURL, rule.Max(500)),
	)
}

func (h *EventHandler) Index(r *web.Request) *web.Response {
	queryFilters, err := r.Query[EventFilters]()
	if err != nil {
		return web.Fail(err)
	}

	filters := sql.EventFilters{
		Keywords: strings.TrimSpace(queryFilters.Keywords),
		Category: strings.TrimSpace(queryFilters.Category),
		Status:   strings.TrimSpace(queryFilters.Status),
	}

	paginated, err := h.eventUsecase.List(r, filters, r.Page(20))
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Events/Index", inertia.Props{
		"events": paginated,
		"filters": map[string]string{
			"keywords": filters.Keywords,
			"category": filters.Category,
			"status":   filters.Status,
		},
		"categories": models.EventCategoryOptions(),
		"statuses":   models.EventStatusOptions(),
		"webUrl":     resolveWebURL(),
	})
}

func (h *EventHandler) Create(r *web.Request) *web.Response {
	speakerMembers, err := h.eventUsecase.ListSpeakerMembers(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Events/Create", inertia.Props{
		"categories":     models.EventCategoryOptions(),
		"bannerFits":     models.EventBannerFitOptions(),
		"speakerMembers": speakerMembers,
	})
}

func (h *EventHandler) Store(r *web.Request) *web.Response {
	form, err := r.Validate[EventFormInput]()
	if err != nil {
		return web.Fail(err)
	}

	bannerURL, err := storeEventBanner(r, form.Banner, nil, false)
	if err != nil {
		return web.Fail(err)
	}

	if _, err := h.eventUsecase.Create(r, formToSaveEventData(form, bannerURL)); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Event berhasil dibuat!")

	return web.RedirectRoute("events.index")
}

func (h *EventHandler) Show(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("event"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	event, err := h.eventUsecase.FindByID(r, id)
	if err != nil {
		return web.Fail(err)
	}
	event.BannerURL = resolveEventBannerDisplayURL(r, event.BannerURL)

	return inertia.Render("Events/Show", inertia.Props{
		"event":  event,
		"webUrl": resolveWebURL(),
	})
}

func (h *EventHandler) Edit(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("event"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	event, err := h.eventUsecase.FindByID(r, id)
	if err != nil {
		return web.Fail(err)
	}
	event.BannerURL = resolveEventBannerDisplayURL(r, event.BannerURL)

	speakerMembers, err := h.eventUsecase.ListSpeakerMembers(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Events/Edit", inertia.Props{
		"event":          event,
		"categories":     models.EventCategoryOptions(),
		"bannerFits":     models.EventBannerFitOptions(),
		"speakerMembers": speakerMembers,
	})
}

func (h *EventHandler) Update(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("event"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	existing, err := h.eventUsecase.FindByID(r, id)
	if err != nil {
		return web.Fail(err)
	}

	form := EventFormInput{eventID: existing.ID}
	if err := r.ValidateInto(&form); err != nil {
		return web.Fail(err)
	}

	bannerURL, err := storeEventBanner(r, form.Banner, existing.BannerURL, form.RemoveBanner)
	if err != nil {
		return web.Fail(err)
	}

	if err := h.eventUsecase.Update(r, existing.ID, formToSaveEventData(form, bannerURL)); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Event berhasil diperbarui!")

	return web.RedirectRoute("events.index")
}

func (h *EventHandler) Destroy(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("event"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	if _, err := h.eventUsecase.FindByID(r, id); err != nil {
		return web.Fail(err)
	}

	if err := h.eventUsecase.Delete(r, id); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Event berhasil dihapus.")

	return web.RedirectRoute("events.index")
}

func eventBannerDisk(r *web.Request) *storage.Disk {
	cfg := config.From(r)
	if cfg.Filesystems.Default == "s3" {
		return storage.From(r)
	}
	if _, hasS3 := cfg.Filesystems.Disks["s3"]; hasS3 {
		return storage.Use("s3")
	}
	return storage.Use("public")
}

func storeEventBanner(
	r *web.Request,
	upload *web.Upload,
	existingURL *string,
	removeBanner bool,
) (*string, error) {
	if upload != nil {
		disk := eventBannerDisk(r)
		path, err := upload.Store(r, disk, "event-banners")
		if err != nil {
			return nil, err
		}
		url, err := disk.URL(r, path)
		if err != nil {
			return nil, err
		}
		return &url, nil
	}

	if removeBanner {
		return nil, nil
	}
	return existingURL, nil
}

func resolveEventBannerDisplayURL(r *web.Request, raw *string) *string {
	if raw == nil {
		return nil
	}
	trimmed := strings.TrimSpace(*raw)
	if trimmed == "" {
		return nil
	}

	key := ""
	if strings.HasPrefix(trimmed, "event-banners/") {
		key = trimmed
	} else if _, after, found := strings.Cut(trimmed, "/event-banners/"); found {
		key = "event-banners/" + after
	}

	if key == "" {
		return &trimmed
	}

	disk := eventBannerDisk(r)
	if signed, err := disk.TemporaryURL(r, key, 15*time.Minute); err == nil && signed != "" {
		return &signed
	}
	return &trimmed
}

func formToSaveEventData(form EventFormInput, bannerURL *string) sql.SaveEventData {
	rawSpeakers := form.Speakers
	if len(rawSpeakers) == 0 && strings.TrimSpace(form.SpeakersJSON) != "" {
		var parsed []EventSpeakerInput
		if err := json.Unmarshal([]byte(form.SpeakersJSON), &parsed); err == nil {
			rawSpeakers = parsed
		}
	}

	speakers := make([]sql.SaveEventSpeakerData, 0, len(rawSpeakers))
	for idx, item := range rawSpeakers {
		userID := strings.TrimSpace(item.UserID)
		if userID == "" {
			continue
		}
		speakers = append(speakers, sql.SaveEventSpeakerData{
			UserID:    userID,
			Role:      trimOptionalString(item.Role),
			Topic:     trimOptionalString(item.Topic),
			SortOrder: idx,
		})
	}

	return sql.SaveEventData{
		Slug:              strings.ToLower(strings.TrimSpace(form.Slug)),
		Title:             strings.TrimSpace(form.Title),
		Category:          strings.TrimSpace(form.Category),
		Date:              strings.TrimSpace(form.Date),
		EndDate:           trimOptionalString(form.EndDate),
		StartTime:         trimOptionalString(form.StartTime),
		EndTime:           trimOptionalString(form.EndTime),
		Location:          strings.TrimSpace(form.Location),
		Address:           trimOptionalString(form.Address),
		IsOnline:          form.IsOnline,
		Description:       strings.TrimSpace(form.Description),
		LongDescription:   trimOptionalString(form.LongDescription),
		Benefits:          trimOptionalString(form.Benefits),
		Notes:             trimOptionalString(form.Notes),
		Speakers:          speakers,
		Agenda:            trimOptionalString(form.Agenda),
		Partners:          trimOptionalString(form.Partners),
		BannerURL:         bannerURL,
		BannerFit:         trimOptionalString(form.BannerFit),
		Hashtag:           trimOptionalString(form.Hashtag),
		Organizer:         trimOptionalString(form.Organizer),
		Fee:               form.Fee,
		RegistrationLabel: trimOptionalString(form.RegistrationLabel),
		RegistrationURL:   trimOptionalString(form.RegistrationURL),
	}
}

func resolveWebURL() string {
	webURL := strings.TrimRight(strings.TrimSpace(os.Getenv("WEB_URL")), "/")
	if webURL == "" {
		return "http://localhost:3010"
	}
	return webURL
}
