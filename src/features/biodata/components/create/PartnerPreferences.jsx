import React from 'react';
import ChipSelector from '@/components/ui/ChipSelector';
import {
  RELIGION_OPTIONS,
  EDUCATION_CHIPS,
  PROFESSION_CHIPS,
  CITY_CHIPS,
  HOBBIES_CHIPS,
} from '../../constants/biodataConstants';
import {
  buildPreferredMinAgeRules,
  buildPreferredMaxAgeRules,
} from '../../validation/biodataValidation';
import FormInput from '../shared/FormInput';
import FormSelect from '../shared/FormSelect';
import FormTextarea from '../shared/FormTextarea';
import SectionHeader from '../shared/SectionHeader';

export default function PartnerPreferences({
  register,
  errors,
  getValues,
  t,
  lang,
  aboutMe,
  setAboutMe,
  partnerExpectations,
  setPartnerExpectations,
  hobbies,
  setHobbies,
  preferredEducation,
  setPreferredEducation,
  preferredProfession,
  setPreferredProfession,
  preferredCity,
  setPreferredCity,
}) {
  const prefError = errors?.preferences || {};

  return (
    <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
      <div className="sm:col-span-2">
        <FormTextarea
          label={t('aboutMe')}
          value={aboutMe}
          onChange={setAboutMe}
          placeholder={t('aboutMePlaceholder')}
          field="aboutMe"
          rows={4}
          lang={lang}
        />
      </div>

      <div className="sm:col-span-2">
        <ChipSelector
          label={t('hobbies')}
          options={HOBBIES_CHIPS}
          value={hobbies}
          onChange={setHobbies}
          placeholder={lang === 'hi' ? 'शौक लिखें...' : 'Type a hobby...'}
        />
      </div>

      <SectionHeader title={t('partnerPreferences')} />

      <div className="sm:col-span-2">
        <FormTextarea
          label={t('partnerExpectations')}
          value={partnerExpectations}
          onChange={setPartnerExpectations}
          placeholder={t('partnerExpectationsPlaceholder')}
          field="partnerExpectations"
          rows={4}
          lang={lang}
        />
      </div>

      <div className="sm:col-span-2">
        <label className="block text-sm font-medium text-[#ffebce] mb-2">
          {t('preferredAgeRange')}
        </label>
        <div className="flex items-center gap-3">
          <input
            aria-label={t('ageMin')}
            {...register('preferences.preferredAgeMin', buildPreferredMinAgeRules(lang))}
            type="number"
            placeholder={t('ageMin')}
            min="18"
            max="80"
            className="w-full px-4 py-3 rounded-xl bg-[#210b15] border border-[#996472] text-white placeholder-[#ba9fa6] focus:outline-none focus:border-yellow-500/80 transition-colors text-base"
          />
          <span className="text-[#e7d4da]/80 text-sm flex-shrink-0">{t('to')}</span>
          <input
            aria-label={t('ageMax')}
            {...register('preferences.preferredAgeMax', buildPreferredMaxAgeRules(getValues, lang))}
            type="number"
            placeholder={t('ageMax')}
            min="18"
            max="80"
            className="w-full px-4 py-3 rounded-xl bg-[#210b15] border border-[#996472] text-white placeholder-[#ba9fa6] focus:outline-none focus:border-yellow-500/80 transition-colors text-base"
          />
          <span className="text-[#e7d4da]/80 text-xs flex-shrink-0">{t('years')}</span>
        </div>
        {(prefError.preferredAgeMin || prefError.preferredAgeMax) && (
          <p role="alert" className="text-red-200 text-sm mt-1">
            {prefError.preferredAgeMin?.message || prefError.preferredAgeMax?.message}
          </p>
        )}
      </div>

      <div className="sm:col-span-2">
        <ChipSelector
          label={t('preferredEducation')}
          options={EDUCATION_CHIPS}
          value={preferredEducation}
          onChange={setPreferredEducation}
          placeholder={lang === 'hi' ? 'शिक्षा लिखें...' : 'Type education...'}
        />
      </div>

      <div className="sm:col-span-2">
        <ChipSelector
          label={t('preferredProfession')}
          options={PROFESSION_CHIPS}
          value={preferredProfession}
          onChange={setPreferredProfession}
          placeholder={lang === 'hi' ? 'पेशा लिखें...' : 'Type profession...'}
        />
      </div>

      <div className="sm:col-span-2">
        <ChipSelector
          label={t('preferredCity')}
          options={CITY_CHIPS}
          value={preferredCity}
          onChange={setPreferredCity}
          placeholder={lang === 'hi' ? 'शहर लिखें...' : 'Type city...'}
        />
      </div>

      <FormSelect
        label={t('preferredReligion')}
        name="preferences.preferredReligion"
        register={register}
        errors={errors.preferences}
        options={RELIGION_OPTIONS}
        lang={lang}
      />

      <FormInput
        label={t('preferredCaste')}
        name="preferences.preferredCaste"
        register={register}
        errors={errors.preferences}
        placeholder={t('preferredCastePlaceholder')}
        lang={lang}
      />

      <div className="sm:col-span-2">
        <FormInput
          label={t('preferredLocation')}
          name="preferences.preferredLocation"
          register={register}
          errors={errors.preferences}
          placeholder={t('preferredLocationPlaceholder')}
          lang={lang}
        />
      </div>
    </div>
  );
}
