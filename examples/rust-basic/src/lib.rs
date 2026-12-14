pub struct Repo {
    pub items: i32,
}

impl Repo {
    pub fn count(&self) -> i32 {
        self.items
    }
}

pub struct Service {
    pub repo: Repo,
}

impl Service {
    pub fn run(&self) -> i32 {
        self.repo.count()
    }
}

pub fn add(a: i32, b: i32) -> i32 {
    a + b
}
