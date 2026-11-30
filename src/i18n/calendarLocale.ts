import { LocaleConfig } from 'react-native-calendars';
import type { Language } from '../types';

LocaleConfig.locales.uk = {
  monthNames: ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'],
  monthNamesShort: ['Січ', 'Лют', 'Бер', 'Кві', 'Тра', 'Чер', 'Лип', 'Сер', 'Вер', 'Жов', 'Лис', 'Гру'],
  dayNames: ['Неділя', 'Понеділок', 'Вівторок', 'Середа', 'Четвер', 'П’ятниця', 'Субота'],
  dayNamesShort: ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
  today: 'Сьогодні',
};
LocaleConfig.locales.en = LocaleConfig.locales[''];

/** Мова календаря змінюється разом із мовою застосунку (поза рендером React). */
export function applyCalendarLocale(lang: Language) {
  LocaleConfig.defaultLocale = lang;
}

applyCalendarLocale('uk');
