<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Class HomeAdminController
 * @package App\Http\Controllers\Admin
 */
class HomeAdminController extends Controller
{
    /**
     * HomeAdminController constructor.
     */
    public function __construct()
    {

    }

    /**
     * index()
     * @return \Illuminate\Contracts\View\Factory|\Illuminate\Contracts\View\View
     * @throws Exception
     */
    public function index()
    {
       $usersCount = count(User::all());
       return view('admin.index', compact('usersCount'));
    }
}
