import React from 'react';
import RadioCard from '@/components/ui/RadioCard';
import ChipSelector from '@/components/ui/ChipSelector';
import { calculateAgeFromDob } from '@/utils/slug';
import { dobRules } from '../../validation/biodataValidation';
import { countOptionalFilled } from '../../utils/biodataFormatter';
import {
  BLOOD_GROUPS,
  DISABILITY_OPTIONS,
  CREATED_BY_OPTIONS,
  LANGUAGE_CHIPS,
} from '../../constants/biodataConstants';
import FormInput from '../shared/FormInput';
import FormSelect from '../shared/FormSelect';
import OptionalSection from '../shared/OptionalSection';

export default function PersonalDetailsStep({
  register,
  errors,
  watch,
  setValue,
  t,
  lang,
  languagesKnown,
  setLanguagesKnown,
}) {
  const maritalOptions = [
    { value: 'Never Married', label: t('neverMarried') },
    { value: 'Divorced', label: t('divorced') },
    { value: 'Widowed', label: t('widowed') },
    { value: 'Awaiting Divorce', label: t('awaitingDivorce') },
  ];
  const complexionOptions = [
    { value: 'Fair', label: t('fair') },
    { value: 'Wheatish', label: t('wheatish') },
    { value: 'Dusky', label: t('dusky') },
    { value: 'Dark', label: t('dark') },
  ];
  const manglikOptions = [
    { value: 'Yes', label: t('yes') },
    { value: 'No', label: t('no') },
    { value: 'Partial', label: t('partial') },
  ];
  const dietOptions = [
    { value: 'Vegetarian', label: t('vegetarian') },
    { value: 'Non-Veg', label: t('nonVeg') },
    { value: 'Jain', label: t('jain') },
    { value: 'Vegan', label: t('vegan') },
  ];
  const smokingOptions = [
    { value: 'No', label: t('no') },
    { value: 'Occasionally', label: t('occasionally') },
    { value: 'Yes', label: t('yes') },
  ];

  const morePersonalCount = countOptionalFilled(
    [
      'personalInfo.weight',
      'personalInfo.bloodGroup',
      'personalInfo.maritalStatus',
      'personalInfo.gotra',
      'personalInfo.zodiac',
      'personalInfo.motherTongue',
      'personalInfo.disability',
      'personalInfo.profileCreatedBy',
    ],
    watch,
    [languagesKnown]
  );

  const lifestyleCount = countOptionalFilled(
    [
      'personalInfo.complexion',
      'personalInfo.manglikStatus',
      'personalInfo.dietPreference',
      'personalInfo.smoking',
      'personalInfo.drinking',
    ],
    watch
  );

  const calcAge = calculateAgeFromDob(watch('personalInfo.dob'));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      <div className="sm:col-span-2">
        <FormInput
          label={t('fullName')}
          name="personalInfo.fullName"
          register={register}
          errors={errors.personalInfo}
          required
          placeholder={t('fullNamePlaceholder')}
          lang={lang}
        />
      </div>

      <FormInput
        label={t('dob')}
        name="personalInfo.dob"
        type="date"
        register={register}
        errors={errors.personalInfo}
        required
        rules={dobRules}
        badge={calcAge ? `${calcAge} ${lang === 'hi' ? 'वर्ष' : 'yrs'}` : null}
        lang={lang}
      />

      <FormInput
        label={t('height')}
        name="personalInfo.height"
        register={register}
        errors={errors.personalInfo}
        placeholder={t('heightPlaceholder')}
        lang={lang}
      />

      <FormInput
        label={t('city')}
        name="personalInfo.city"
        register={register}
        errors={errors.personalInfo}
        placeholder={t('cityPlaceholder')}
        lang={lang}
      />

      <FormInput
        label={t('religion')}
        name="personalInfo.religion"
        register={register}
        errors={errors.personalInfo}
        placeholder={t('religionPlaceholder')}
        lang={lang}
      />

      <FormInput
        label={t('caste')}
        name="personalInfo.caste"
        register={register}
        errors={errors.personalInfo}
        placeholder={t('castePlaceholder')}
        required
        lang={lang}
      />

      <OptionalSection
        lang={lang}
        en="More personal details"
        hi="अन्य व्यक्तिगत जानकारी"
        filledCount={morePersonalCount}
      >
        <FormInput
          label={t('weight')}
          name="personalInfo.weight"
          register={register}
          errors={errors.personalInfo}
          placeholder={t('weightPlaceholder')}
          lang={lang}
        />

        <FormSelect
          label={t('bloodGroup')}
          name="personalInfo.bloodGroup"
          register={register}
          errors={errors.personalInfo}
          options={BLOOD_GROUPS}
          lang={lang}
        />

        <div className="sm:col-span-2">
          <RadioCard
            label={t('maritalStatus')}
            options={maritalOptions}
            value={watch('personalInfo.maritalStatus')}
            onChange={(v) => setValue('personalInfo.maritalStatus', v)}
            columns={4}
          />
        </div>

        <FormInput
          label={t('gotra')}
          name="personalInfo.gotra"
          register={register}
          errors={errors.personalInfo}
          placeholder={t('gotraPlaceholder')}
          lang={lang}
        />

        <FormInput
          label={t('zodiac')}
          name="personalInfo.zodiac"
          register={register}
          errors={errors.personalInfo}
          placeholder={t('zodiacPlaceholder')}
          lang={lang}
        />

        <FormInput
          label={t('motherTongue')}
          name="personalInfo.motherTongue"
          register={register}
          errors={errors.personalInfo}
          placeholder={t('motherTonguePlaceholder')}
          lang={lang}
        />

        <FormSelect
          label={t('disability')}
          name="personalInfo.disability"
          register={register}
          errors={errors.personalInfo}
          options={DISABILITY_OPTIONS}
          lang={lang}
        />

        <FormSelect
          label={t('profileCreatedBy')}
          name="personalInfo.profileCreatedBy"
          register={register}
          errors={errors.personalInfo}
          options={CREATED_BY_OPTIONS}
          lang={lang}
        />

        <div className="sm:col-span-2">
          <ChipSelector
            label={t('languagesKnown')}
            options={LANGUAGE_CHIPS}
            value={languagesKnown}
            onChange={setLanguagesKnown}
            placeholder={lang === 'hi' ? 'भाषा लिखें...' : 'Type a language...'}
          />
        </div>
      </OptionalSection>

      <OptionalSection
        lang={lang}
        en="Lifestyle and preferences"
        hi="खान-पान और जीवनशैली"
        filledCount={lifestyleCount}
      >
        <div className="sm:col-span-2">
          <RadioCard
            label={t('complexion')}
            options={complexionOptions}
            value={watch('personalInfo.complexion')}
            onChange={(v) => setValue('personalInfo.complexion', v)}
            columns={4}
          />
        </div>

        <div className="sm:col-span-2">
          <RadioCard
            label={t('manglikStatus')}
            options={manglikOptions}
            value={watch('personalInfo.manglikStatus')}
            onChange={(v) => setValue('personalInfo.manglikStatus', v)}
            columns={3}
          />
        </div>

        <div className="sm:col-span-2">
          <RadioCard
            label={t('dietPreference')}
            options={dietOptions}
            value={watch('personalInfo.dietPreference')}
            onChange={(v) => setValue('personalInfo.dietPreference', v)}
            columns={4}
          />
        </div>

        <div>
          <RadioCard
            label={t('smoking')}
            options={smokingOptions}
            value={watch('personalInfo.smoking')}
            onChange={(v) => setValue('personalInfo.smoking', v)}
            columns={3}
          />
        </div>

        <div>
          <RadioCard
            label={t('drinking')}
            options={smokingOptions}
            value={watch('personalInfo.drinking')}
            onChange={(v) => setValue('personalInfo.drinking', v)}
            columns={3}
          />
        </div>
      </OptionalSection>
    </div>
  );
}
