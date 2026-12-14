namespace Demo;

public class UserService
{
    private Repo repo;

    public string Get(int id)
    {
        return repo.Find(id);
    }
}
