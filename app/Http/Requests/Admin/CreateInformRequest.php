<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\Inform;
use Illuminate\Validation\Rule;

class CreateInformRequest extends FormRequest
{

    /**
     * Determine if the user is authorized to make this request.
     *
     * @return bool
     */
    public function authorize()
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array
     */
    public function rules()
    {
        return   $rules=[
            'introduction_title' =>  ['required'],
            'introduction' =>  ['required'],
            'title_skills_contrast' =>  ['required'],
            'skills_contrast' =>  ['required'],
            'title_skills_top' =>  ['required'],
            'skills_top' =>  ['required'],
            'title_behaviors_contrast' =>  ['required'],
            'behaviors_contrast' =>  ['required'],
            'title_top_rated_behaviors' =>  ['required'],
            'top_rated_behaviors' =>  ['required'],
        ];
    }
}
