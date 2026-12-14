package main

import "fmt"

type Repo struct {
	Items int
}

func (r *Repo) Count() int {
	return r.Items
}

type Service struct {
	Repo *Repo
}

func (s *Service) Run() int {
	return s.Repo.Count()
}

type Handler struct {
	Svc *Service
}

func (h *Handler) Handle() int {
	return h.Svc.Run()
}

func main() {
	repo := &Repo{Items: 3}
	svc := &Service{Repo: repo}
	fmt.Println(svc.Run())
}
