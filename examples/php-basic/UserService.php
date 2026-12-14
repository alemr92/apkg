<?php

namespace Demo;

class UserService
{
    public function get(int $id)
    {
        return $this->repo->find($id);
    }
}
