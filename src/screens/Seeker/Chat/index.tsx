import React, { memo, ReactNode } from 'react';
import {
  StyleSheet,
  View,
  Image,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

import Typography from '@/components/ui/Typography';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import Feather from 'react-native-vector-icons/Feather';


type SectionProps = {
  title: string;
  children: ReactNode;
  editable?: boolean;
  addable?: boolean;
};

const SeekerProfile = () => {
  const user = {
    name: 'Sarah Johnson',
    role: 'Registered Designer',
    joined: '2021',
    location: 'Delhi',
    languages: 'English, Spanish',
    skills: ['Customer Service', 'Sales', 'Time Management', 'Communication', 'Problem Solving'],
    experiences: [
      { company: 'Retail Store A', role: 'Sales Associate', years: '2021 - 2022' },
      { company: 'Retail Store A', role: 'Sales Associate', years: '2021 - 2022' },
    ],
    documents: [{ title: 'Resume' }],
    jobs: [
      { title: 'Marketing Assistant', lister: 'Sarah', years: '2021 - 2022' },
      { title: 'Marketing Assistant Event Setup', lister: 'Mike', years: '2021 - 2022' },
    ],
    rating: {
      average: 4.8,
      totalReviews: 12,
      distribution: [
        { stars: 5, percent: 70 },
        { stars: 4, percent: 20 },
        { stars: 3, percent: 5 },
        { stars: 2, percent: 3 },
        { stars: 1, percent: 2 },
      ],
    },
  };


  const Section: React.FC<SectionProps> = ({ title, children, editable, addable }) => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Typography style={styles.sectionTitle}>{title}</Typography>
        {editable && <Feather name="edit-2" size={16} color="#333" />}
        {addable && <Feather name="plus" size={16} color="#333" />}
      </View>
      {children}
    </View>
  );


  return (
    <SeekerHeaderWrapper
      headerTitle="Your Profile"
      leftIconSource={require('@/assets/images/userProfile.png')}
    >
      <ScrollView contentContainerStyle={styles.container}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar} />
          <Typography style={styles.role}>{user.role}</Typography>
          <Typography style={styles.joined}>Joined {user.joined}</Typography>
          <Typography style={styles.name}>{user.name}</Typography>
        </View>

        {/* Personal Info */}
        <Section title="Personal Info" editable>
          <View style={styles.row}>
            <Typography style={styles.label}>Location</Typography>
            <Typography style={styles.value}>{user.location}</Typography>
          </View>
          <View style={styles.row}>
            <Typography style={styles.label}>Languages</Typography>
            <Typography style={styles.value}>{user.languages}</Typography>
          </View>
        </Section>

        {/* Skills */}
        <Section title="Skills & Certifications" editable>
          <View style={styles.skillsWrap}>
            {user.skills.map((skill, index) => (
              <View key={index} style={styles.skillChip}>
                <Typography>{skill}</Typography>
              </View>
            ))}
          </View>
        </Section>

        {/* Work Experience */}
        <Section title="Work Experience" addable>
          {user.experiences.map((exp, index) => (
            <View key={index} style={styles.expItem}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography style={styles.expCompany}>{exp.company}</Typography>
                <Typography style={styles.expYears}>{exp.years}</Typography>
              </View>

              <Typography style={styles.expRole}>{exp.role}</Typography>
            </View>
          ))}
        </Section>

        {/* Documents */}
        <Section title="Documents" addable>
          {user.documents.map((doc, index) => (
            <View key={index} style={styles.docItem}>
              <Typography>{doc.title}</Typography>
              <Feather name="download" size={18} color="#333" />
            </View>
          ))}
        </Section>

        {/* Job History */}
        <Section title="Job History on WorkNow" addable>
          {user.jobs.map((job, index) => (
            <View key={index} style={styles.expItem}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography style={styles.expCompany}>{job.title}</Typography>
                <Typography style={styles.expYears}>{job.years}</Typography>
              </View>
              <Typography style={styles.expRole}>Lister: {job.lister}</Typography>
            </View>
          ))}
        </Section>

        {/* Rating Overview */}
        <Section title="Rating Overview">
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={styles.ratingBox}>
              <Typography style={styles.ratingValue}>{user.rating.average}</Typography>
              <Typography>⭐ ({user.rating.totalReviews} Reviews)</Typography>
            </View>
            <View style={{flex:1,paddingHorizontal:25}}>
              {user.rating.distribution.map((item, index) => (
                <View key={index} style={styles.ratingRow}>
                  <Typography>{item.stars}</Typography>
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${item.percent}%` }]} />
                  </View>
                  <Typography>{item.percent}%</Typography>
                </View>
              ))}
            </View>

          </View>
        </Section>
      </ScrollView>
    </SeekerHeaderWrapper>
  );
};

export default memo(SeekerProfile);



const styles = StyleSheet.create({
  container: {
    padding: 16,
    flex: 1,
    paddingBottom: 120
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#ccc',
    marginBottom: 8,
  },
  role: { color: '#555' },
  joined: { color: '#555' },
  name: { fontSize: 18, fontWeight: '600', marginTop: 4 },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sectionTitle: {
    fontWeight: '600',
    fontSize: 16,
    textDecorationLine:'underline'
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 },
  label: { color: '#777' },
  value: { color: '#333' },
  skillsWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  skillChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    margin: 4,
  },
  expItem: { marginBottom: 8 },
  expCompany: { fontWeight: '600' },
  expRole: { color: '#4A739C', fontWeight: '400', fontSize: 12 },
  expYears: { color: '#4A739C', fontWeight: '400', fontSize: 12 },
  docItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  ratingBox: { alignItems: 'center', marginBottom: 10 },
  ratingValue: { fontSize: 24, fontWeight: '700' },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#eee',
    borderRadius: 6,
    marginHorizontal: 8,
  },
  progressFill: {
    height: 6,
    backgroundColor: '#f4a261',
    borderRadius: 6,
  },
});
