<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function members()
    {
        $members = User::whereHas('role', function ($query) {
            $query->where('name', 'Member');
        })
            ->select('id', 'name', 'email')
            ->orderBy('name')
            ->get();

        return response()->json([
            'members' => $members,
        ]);
    }
}
