import React, { useState, useMemo } from 'react';
import { View, Text, Image, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { mockPets } from '@/data/pets';
import EmptyState from '@/components/EmptyState';
import type { Pet } from '@/types/pet';

const PetProfilePage: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [pets] = useState<Pet[]>(mockPets);

  const filteredPets = useMemo(() => {
    if (!searchText.trim()) return pets;
    const kw = searchText.toLowerCase();
    return pets.filter(p =>
      p.name.toLowerCase().includes(kw) ||
      p.breed.toLowerCase().includes(kw) ||
      p.ownerName.toLowerCase().includes(kw)
    );
  }, [pets, searchText]);

  const handleCall = (phone: string, name: string) => {
    console.log('[PetProfile] 联系主人:', name, phone);
    Taro.makePhoneCall({
      phoneNumber: phone,
      fail: () => {
        Taro.showToast({ title: `联系电话：${phone}`, icon: 'none' });
      }
    });
  };

  const handleAdd = () => {
    Taro.showToast({ title: '新增宠物功能开发中', icon: 'none' });
    console.log('[PetProfile] 新增宠物档案');
  };

  const handleViewDetail = (pet: Pet) => {
    console.log('[PetProfile] 查看详情:', pet.id, pet.name);
    Taro.showActionSheet({
      itemList: ['查看健康档案', '查看喂养记录', '编辑档案', '预约寄养'],
      success: (res) => {
        const actions = ['查看健康档案', '查看喂养记录', '编辑档案', '预约寄养'];
        Taro.showToast({ title: `${actions[res.tapIndex]}功能开发中`, icon: 'none' });
      }
    });
  };

  return (
    <View className={styles.container}>
      <View className={styles.searchBar}>
        <Text className={styles.searchIcon}>🔍</Text>
        <Input
          className={styles.searchInput}
          placeholder="搜索宠物名称、品种、主人..."
          value={searchText}
          onInput={(e) => setSearchText(e.detail.value)}
        />
      </View>

      {filteredPets.length === 0 ? (
        <EmptyState icon="🐾" title="未找到宠物" desc="换个关键词试试吧" />
      ) : (
        <View className={styles.petList}>
          {filteredPets.map(pet => (
            <View key={pet.id} className={styles.petCard} onClick={() => handleViewDetail(pet)}>
              <View className={styles.cardHeader}>
                <Image className={styles.petAvatar} src={pet.avatar} mode="aspectFill" />
                <View className={styles.petHeaderInfo}>
                  <Text className={styles.petName}>{pet.name}</Text>
                  <View style={{ marginBottom: 6 }}>
                    <Text className={styles.petTypeTag}>{pet.typeText}</Text>
                    <Text className={styles.petTypeTag}>{pet.genderText}</Text>
                  </View>
                  <Text className={styles.petBreed}>{pet.breed}</Text>
                </View>
              </View>

              <View className={styles.petMeta}>
                <View className={styles.metaItem}>
                  <Text className={styles.metaValue}>{pet.age}</Text>
                  <Text className={styles.metaLabel}>年龄(岁)</Text>
                </View>
                <View className={styles.metaItem}>
                  <Text className={styles.metaValue}>{pet.weight}</Text>
                  <Text className={styles.metaLabel}>体重(kg)</Text>
                </View>
                <View className={styles.metaItem}>
                  <Text className={styles.metaValue}>{pet.vaccineRecord ? '✓' : '✗'}</Text>
                  <Text className={styles.metaLabel}>疫苗</Text>
                </View>
                <View className={styles.metaItem}>
                  <Text className={styles.metaValue}>
                    {pet.dietaryNotes ? '定制' : '标准'}
                  </Text>
                  <Text className={styles.metaLabel}>饮食</Text>
                </View>
              </View>

              {pet.healthNotes && (
                <View className={styles.infoSection}>
                  <Text className={styles.sectionTitle}>💊 健康记录</Text>
                  <Text className={styles.sectionContent}>{pet.healthNotes}</Text>
                </View>
              )}

              {pet.dietaryNotes && (
                <View className={styles.infoSection}>
                  <Text className={styles.sectionTitle}>🍽️ 饮食注意</Text>
                  <Text className={styles.sectionContent}>{pet.dietaryNotes}</Text>
                </View>
              )}

              <View className={styles.ownerInfo}>
                <View className={styles.ownerAvatar}>👤</View>
                <View className={styles.ownerDetail}>
                  <Text className={styles.ownerName}>{pet.ownerName}</Text>
                  <Text className={styles.ownerPhone}>{pet.ownerPhone}</Text>
                </View>
                <View
                  className={styles.actionBtn}
                  onClick={(e) => { e.stopPropagation(); handleCall(pet.ownerPhone, pet.ownerName); }}
                >
                  联系
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      <View className={styles.addFab} onClick={handleAdd}>+</View>
    </View>
  );
};

export default PetProfilePage;
