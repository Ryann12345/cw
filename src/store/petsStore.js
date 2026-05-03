import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { mockPets } from '../data/mockData'
import dayjs from 'dayjs'

export const usePetsStore = defineStore('pets', () => {
  const pets = ref([...mockPets])
  const searchKeyword = ref('')
  const filterType = ref('all')
  const filterStatus = ref('all')
  const sortBy = ref('latest')

  const filteredPets = computed(() => {
    let result = [...pets.value]

    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase()
      result = result.filter(pet => 
        pet.name.toLowerCase().includes(keyword) ||
        pet.breed.toLowerCase().includes(keyword) ||
        pet.color.toLowerCase().includes(keyword) ||
        pet.lostLocation.toLowerCase().includes(keyword) ||
        pet.features.some(f => f.toLowerCase().includes(keyword))
      )
    }

    if (filterType.value !== 'all') {
      result = result.filter(pet => pet.type === filterType.value)
    }

    if (filterStatus.value !== 'all') {
      result = result.filter(pet => pet.status === filterStatus.value)
    }

    if (sortBy.value === 'latest') {
      result.sort((a, b) => dayjs(b.lostTime).valueOf() - dayjs(a.lostTime).valueOf())
    } else if (sortBy.value === 'reward') {
      result.sort((a, b) => b.reward - a.reward)
    } else if (sortBy.value === 'status') {
      result.sort((a, b) => {
        const order = { missing: 0, found: 1 }
        return order[a.status] - order[b.status]
      })
    }

    return result
  })

  const missingPets = computed(() => pets.value.filter(p => p.status === 'missing'))
  const foundPets = computed(() => pets.value.filter(p => p.status === 'found'))

  function addPet(petData) {
    const newPet = {
      id: `pet_${Date.now()}`,
      ...petData,
      status: 'missing',
      createdAt: dayjs().format('YYYY-MM-DD HH:mm')
    }
    pets.value.unshift(newPet)
    return newPet
  }

  function updatePet(petId, updates) {
    const index = pets.value.findIndex(p => p.id === petId)
    if (index !== -1) {
      pets.value[index] = { ...pets.value[index], ...updates }
    }
  }

  function markAsFound(petId, foundTime) {
    updatePet(petId, {
      status: 'found',
      foundTime: foundTime || dayjs().format('YYYY-MM-DD HH:mm')
    })
  }

  function getPetById(petId) {
    return pets.value.find(p => p.id === petId)
  }

  function setSearchKeyword(keyword) {
    searchKeyword.value = keyword
  }

  function setFilterType(type) {
    filterType.value = type
  }

  function setFilterStatus(status) {
    filterStatus.value = status
  }

  function setSortBy(sort) {
    sortBy.value = sort
  }

  return {
    pets,
    searchKeyword,
    filterType,
    filterStatus,
    sortBy,
    filteredPets,
    missingPets,
    foundPets,
    addPet,
    updatePet,
    markAsFound,
    getPetById,
    setSearchKeyword,
    setFilterType,
    setFilterStatus,
    setSortBy
  }
})
