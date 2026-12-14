#include <stdio.h>

struct Repo {
    int items;
};

struct Service {
    struct Repo repo;
};

static int repo_count(struct Repo *repo) {
    return repo->items;
}

static int service_run(struct Service *svc) {
    return repo_count(&svc->repo);
}

int main(void) {
    struct Service svc;
    svc.repo.items = 3;
    printf("%d\n", service_run(&svc));
    return 0;
}
