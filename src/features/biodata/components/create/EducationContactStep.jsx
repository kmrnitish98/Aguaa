import React from 'react';
import {
  mobileRules,
  optionalEmailRules,
} from '../../validation/biodataValidation';
import { countOptionalFilled } from '../../utils/biodataFormatter';
import {
  INCOME_OPTIONS,
  OCCUPATION_TYPE_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
} from '../../constants/biodataConstants';
import FormInput from '../shared/FormInput';
import FormSelect from '../shared/FormSelect';
import FormTextarea from '../shared/FormTextarea';
import OptionalSection from '../shared/OptionalSection';
import SectionHeader from '../shared/SectionHeader';
import FamilyDetails from './FamilyDetails';
import PartnerPreferences from './PartnerPreferences';

export default function EducationContactStep({
  register,
  errors,
  watch,
  getValues,
  t,
  lang,
  careerDescription,
  setCareerDescription,
  siblings,
  setSiblings,
  brothersCount,
  setBrothersCount,
  sistersCount,
  setSistersCount,
  marriedSiblings,
  setMarriedSiblings,
  familyValues,
  setFamilyValues,
  familyDescription,
  setFamilyDescription,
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
  const moreEducationCount = countOptionalFilled(
    [
      'educationInfo.college',
      'educationInfo.passingYear',
      'educationInfo.additionalQualification',
      'educationInfo.employer',
      'educationInfo.occupationType',
      'educationInfo.employmentType',
      'educationInfo.workLocation',
      'educationInfo.annualIncome',
    ],
    watch,
    [careerDescription]
  );

  const aboutPrefCount = countOptionalFilled(
    [
      'preferences.preferredAgeMin',
      'preferences.preferredAgeMax',
      'preferences.preferredReligion',
      'preferences.preferredCaste',
      'preferences.preferredLocation',
    ],
    watch,
    [aboutMe, partnerExpectations, hobbies, preferredEducation, preferredProfession, preferredCity]
  );

  const familyCount = countOptionalFilled(
    [
      'familyInfo.fatherName',
      'familyInfo.fatherOccupation',
      'familyInfo.motherName',
      'familyInfo.motherOccupation',
      'familyInfo.nativePlace',
      'familyInfo.familyType',
      'familyInfo.familyStatus',
      'familyInfo.familyIncome',
    ],
    watch,
    [brothersCount, sistersCount, marriedSiblings, familyValues, familyDescription, siblings]
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      <div className="sm:col-span-2">
        <FormInput
          label={t('highestQualification')}
          name="educationInfo.highestQualification"
          register={register}
          errors={errors.educationInfo}
          required
          placeholder={t('highestQualificationPlaceholder')}
          lang={lang}
        />
      </div>

      <FormInput
        label={t('occupation')}
        name="educationInfo.occupation"
        register={register}
        errors={errors.educationInfo}
        placeholder={t('occupationPlaceholder')}
        lang={lang}
      />

      <OptionalSection
        lang={lang}
        en="More education & work details"
        hi="पढ़ाई व काम की अन्य जानकारी"
        filledCount={moreEducationCount}
      >
        <FormInput
          label={t('college')}
          name="educationInfo.college"
          register={register}
          errors={errors.educationInfo}
          placeholder={t('collegePlaceholder')}
          lang={lang}
        />
        <FormInput
          label={t('passingYear')}
          name="educationInfo.passingYear"
          register={register}
          errors={errors.educationInfo}
          placeholder={t('passingYearPlaceholder')}
          lang={lang}
        />
        <div className="sm:col-span-2">
          <FormInput
            label={t('additionalQualification')}
            name="educationInfo.additionalQualification"
            register={register}
            errors={errors.educationInfo}
            placeholder={t('additionalQualificationPlaceholder')}
            lang={lang}
          />
        </div>
        <FormInput
          label={t('employer')}
          name="educationInfo.employer"
          register={register}
          errors={errors.educationInfo}
          placeholder={t('employerPlaceholder')}
          lang={lang}
        />
        <FormSelect
          label={t('occupationType')}
          name="educationInfo.occupationType"
          register={register}
          errors={errors.educationInfo}
          options={OCCUPATION_TYPE_OPTIONS}
          lang={lang}
        />
        <FormSelect
          label={t('employmentType')}
          name="educationInfo.employmentType"
          register={register}
          errors={errors.educationInfo}
          options={EMPLOYMENT_TYPE_OPTIONS}
          lang={lang}
        />
        <FormInput
          label={t('workLocation')}
          name="educationInfo.workLocation"
          register={register}
          errors={errors.educationInfo}
          placeholder={t('workLocationPlaceholder')}
          lang={lang}
        />
        <FormSelect
          label={t('annualIncome')}
          name="educationInfo.annualIncome"
          register={register}
          errors={errors.educationInfo}
          options={INCOME_OPTIONS}
          lang={lang}
        />
        <div className="sm:col-span-2">
          <FormTextarea
            label={t('careerDescription')}
            value={careerDescription}
            onChange={setCareerDescription}
            placeholder={t('careerDescriptionPlaceholder')}
            field="careerSummary"
            rows={3}
            lang={lang}
          />
        </div>
      </OptionalSection>

      <SectionHeader title={lang === 'hi' ? 'संपर्क सूत्र' : 'Contact Details'} />

      <FormInput
        label={t('contactName')}
        name="preferences.contactName"
        register={register}
        errors={errors.preferences}
        required
        placeholder={t('contactNamePlaceholder')}
        lang={lang}
      />

      <FormInput
        label={t('contactPhone')}
        name="preferences.contactPhone"
        type="tel"
        register={register}
        errors={errors.preferences}
        required
        rules={mobileRules}
        placeholder={t('contactPhonePlaceholder')}
        lang={lang}
      />

      <OptionalSection
        lang={lang}
        en="Optional email address"
        hi="वैकल्पिक ईमेल"
        filledCount={watch('preferences.contactEmail') ? 1 : 0}
      >
        <div className="sm:col-span-2">
          <FormInput
            label={t('contactEmail')}
            name="preferences.contactEmail"
            type="email"
            register={register}
            errors={errors.preferences}
            rules={optionalEmailRules}
            placeholder={t('contactEmailPlaceholder')}
            lang={lang}
          />
        </div>
      </OptionalSection>

      <OptionalSection
        lang={lang}
        en="About me & partner preferences"
        hi="मेरे बारे में और जीवनसाथी की पसंद"
        filledCount={aboutPrefCount}
      >
        <PartnerPreferences
          register={register}
          errors={errors}
          getValues={getValues}
          t={t}
          lang={lang}
          aboutMe={aboutMe}
          setAboutMe={setAboutMe}
          partnerExpectations={partnerExpectations}
          setPartnerExpectations={setPartnerExpectations}
          hobbies={hobbies}
          setHobbies={setHobbies}
          preferredEducation={preferredEducation}
          setPreferredEducation={setPreferredEducation}
          preferredProfession={preferredProfession}
          setPreferredProfession={setPreferredProfession}
          preferredCity={preferredCity}
          setPreferredCity={setPreferredCity}
        />
      </OptionalSection>

      <OptionalSection
        lang={lang}
        en="Family details (Parents, siblings)"
        hi="पारिवारिक जानकारी (माता-पिता, भाई-बहन)"
        filledCount={familyCount}
      >
        <FamilyDetails
          register={register}
          errors={errors}
          t={t}
          lang={lang}
          siblings={siblings}
          setSiblings={setSiblings}
          brothersCount={brothersCount}
          setBrothersCount={setBrothersCount}
          sistersCount={sistersCount}
          setSistersCount={setSistersCount}
          marriedSiblings={marriedSiblings}
          setMarriedSiblings={setMarriedSiblings}
          familyValues={familyValues}
          setFamilyValues={setFamilyValues}
          familyDescription={familyDescription}
          setFamilyDescription={setFamilyDescription}
        />
      </OptionalSection>
    </div>
  );
}
