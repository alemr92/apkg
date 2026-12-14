package demo

import demo.Repo

class UserService(val repo: Repo) {
    fun getUser(id: Int): String {
        return repo.find(id)
    }
}
