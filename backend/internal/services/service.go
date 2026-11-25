package services

import (
	"brainery/internal/models"
	"brainery/internal/repositories"
	"context"
)

type Service struct{ Store *repositories.Store }

func (s *Service) Apply(ctx context.Context, a models.Application) (int64, error) {
	if e := a.Validate(); e != nil {
		return 0, e
	}
	return s.Store.Application(ctx, a)
}
func (s *Service) Contact(ctx context.Context, c models.Contact) (int64, error) {
	if e := c.Validate(); e != nil {
		return 0, e
	}
	return s.Store.Contact(ctx, c)
}
