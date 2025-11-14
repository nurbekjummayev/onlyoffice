<?php

namespace App\Filament\Resources\Documents\Schemas;

use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\ViewField;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class DocumentForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Hujjat ma\'lumotlari')
                    ->schema([
                        TextInput::make('title')
                            ->label('Nomi')
                            ->required()
                            ->columnSpan(2),

                        DateTimePicker::make('deadline')
                            ->label('Imzolash muddati')
                            ->required()
                            ->default(now()->addDays(7)),

                        Select::make('status')
                            ->label('Holat')
                            ->options([
                                'draft' => 'Qoralama',
                                'pending' => 'Kutilmoqda',
                                'completed' => 'Yakunlangan',
                                'expired' => 'Muddati o\'tgan',
                            ])
                            ->default('draft')
                            ->required(),
                    ])
                    ->columns(3),

                Section::make('Imzolovchilar')
                    ->schema([
                        Repeater::make('signers')
                            ->relationship()
                            ->schema([
                                Select::make('identifier_type')
                                    ->label('Turi')
                                    ->options([
                                        'pinfl' => 'PINFL',
                                        'inn' => 'INN',
                                    ])
                                    ->required()
                                    ->default('pinfl'),

                                TextInput::make('identifier')
                                    ->label('PINFL/INN')
                                    ->required()
                                    ->maxLength(14),

                                Select::make('status')
                                    ->label('Holat')
                                    ->options([
                                        'pending' => 'Kutilmoqda',
                                        'signed' => 'Imzolangan',
                                        'rejected' => 'Rad etilgan',
                                    ])
                                    ->default('pending'),
                            ])
                            ->columns(3)
                            ->defaultItems(1)
                            ->addActionLabel('Imzolovchi qo\'shish')
                            ->collapsible(),
                    ]),

                Section::make('Hujjat matni')
                    ->schema([
                        ViewField::make('editor')
                            ->label('')
                            ->view('filament.forms.components.onlyoffice-editor')
                            ->visible(fn ($record) => $record !== null),

                        Textarea::make('content')
                            ->label('Matn')
                            ->rows(10)
                            ->columnSpanFull()
                            ->visible(fn ($record) => $record === null)
                            ->helperText('Hujjatni saqlangandan keyin ONLYOFFICE editor ochiladi'),
                    ])->columnSpanFull(),
            ]);
    }
}
