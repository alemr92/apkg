import Foundation

class UserService {
    func get(id: Int) -> String {
        return repo.find(id)
    }
}
