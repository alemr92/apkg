#pragma once

namespace demo {

class Repo {
public:
    int items = 0;
    int count() { return items; }
};

class Service {
public:
    Repo repo;
    int run() { return repo.count(); }
};

} // namespace demo
