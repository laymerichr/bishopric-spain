<?php

namespace App\Http\Controllers\Admin;


use App\Http\Requests\Admin\CreateClientRequest;
use App\Models\Admin\Client;
use App\Models\Admin\Language;
use App\Http\Controllers\AppBaseController;
use Exception;
use Illuminate\Http\Request;
use Flash;
use Response;
use App\Http\Services\Admin\ClientService;

/**
 * Class ClientController
 * @package App\Http\Controllers\Admin
 */
class ClientController extends AppBaseController
{
    /** @var  ClientService */
    private $clientService;

    /**
     * ClientController constructor.
     * @param ClientService $clientService
     */
    public function __construct(ClientService $clientService)
    {
        $this->clientService = $clientService;
    }

    /**
     * index(Request $request
     * Display a listing of the Client.
     * @param Request $request
     * @return \Illuminate\Contracts\View\Factory|\Illuminate\Contracts\View\View
     */
    public function index(Request $request)
    {
        $clients = Client::all(); //dd($clients[0]->image);

        return view('admin.clients.index')
            ->with('clients', $clients);
    }

    /**
     * create()
     * Show the form for creating a new Client.
     * @return \Illuminate\Contracts\View\Factory|\Illuminate\Contracts\View\View
     */
    public function create()
    {
        $languages = Language::where('active',true)->get();
        return view('admin.clients.fields')
            ->with('languages', $languages);
    }

    /**
     * store(Request $request)
     * Store a newly created Client in storage.
     * @param Request $request
     * @return \Illuminate\Http\RedirectResponse|\Illuminate\Routing\Redirector
     * @throws Exception
     */
    public function store(CreateClientRequest $request)
    {
        $this->clientService->store($request);

        //Enviar notificacion de creado al nuevo usuario

        return redirect(route('clients.index'));
    }

    /**
     * show($id)
     * @param $id
     * @return \Illuminate\Contracts\View\Factory|\Illuminate\Contracts\View\View|\Illuminate\Http\RedirectResponse|\Illuminate\Routing\Redirector
     */
    public function show($id)
    {
        $client = Client::find($id);

        if (empty($client)) {
            Flash::error('Client not found');

            return redirect(route('admin.clients.index'));
        }

        return view('admin.clients.show')->with('client', $client);
    }

    /**
     * edit($id)
     * Show the form for editing the specified Client.
     * @param $id
     * @return \Illuminate\Contracts\View\Factory|\Illuminate\Contracts\View\View|\Illuminate\Http\RedirectResponse|\Illuminate\Routing\Redirector
     * @throws Exception
     */
    public function edit($id)
    {
        $client = Client::with('user')->find($id);
        $languageDefault=Language::find($client->user['language_id']);

        if (empty($client)) {
            Flash::error('Client not found');

            return redirect(route('clients.index'));
        }
        $translations=$client->getTranslations('description');

        $languages = Language::where('active',true)->get();
        $translationsView=[];
        foreach ($languages as $language){
            if(array_key_exists($language['code'],$translations))
            {
                $translationsView += [
                    $language['code'] => $translations[$language['code']],
                ];
            }
            else {
                $translationsView += [
                    $language['code'] => "",
                ];
            }
        }
        return view('admin.clients.fields_edit')
            ->with('client', $client)
            ->with('languageDefault', $languageDefault)
            ->with('languages', $languages)
            ->with('translations', $translationsView);
    }

    /**
     * update($id, Request $request)
     * Update the specified Client in storage.
     * @param $id
     * @param Request $request
     * @return \Illuminate\Http\RedirectResponse|\Illuminate\Routing\Redirector
     */
    public function update($id, Request $request)
    {
        $this->clientService->update($id, $request);
        return redirect(route('clients.index'));
    }

    /**
     * destroy($id)
     * Remove the specified Client from storage.
     * @param $id
     * @return \Illuminate\Http\RedirectResponse|\Illuminate\Routing\Redirector
     */
    public function destroy($id)
    {
        $client = Client::with(['user'])->find($id);
        $user = $client->user;
        if (empty($client)) {
            return redirect(route('clients.index'));
        }
        $client->delete();

        $user->delete();

        return redirect(route('clients.index'));
    }

    /**
     * enable($id)
     * Enable client
     * @param $id
     * @return \Illuminate\Http\RedirectResponse|\Illuminate\Routing\Redirector
     */
    public function enable($id)
    {
        $client = Client::with(['user'])->find($id);
        $user = $client->user;

        if (empty($client)) {
            return redirect(route('clients.index'));
        }
        $client->active = true;
        $client->save();

        $user->active = true;
        $user->save();

        return redirect(route('clients.index'));
    }

    /**
     * disable($id)
     * Disable client
     * @param $id
     * @return \Illuminate\Http\RedirectResponse|\Illuminate\Routing\Redirector
     */
    public function disable($id)
    {
        $client = Client::with(['user'])->find($id);
        $user = $client->user;

        if (empty($client)) {
            return redirect(route('clients.index'));
        }
        $client->active = false;
        $client->save();

        $user->active = false;
        $user->save();


        return redirect(route('clients.index'));
    }
}
