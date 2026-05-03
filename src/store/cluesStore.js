import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { mockClues } from '../data/mockData'
import { usePetsStore } from './petsStore'
import dayjs from 'dayjs'

export const useCluesStore = defineStore('clues', () => {
  const clues = ref([...mockClues])
  const searchKeyword = ref('')
  const filterValid = ref('all')
  const filterPetId = ref(null)
  const sortBy = ref('latest')

  const petsStore = usePetsStore()

  const filteredClues = computed(() => {
    let result = [...clues.value]

    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase()
      result = result.filter(clue =>
        clue.location.toLowerCase().includes(keyword) ||
        clue.description.toLowerCase().includes(keyword) ||
        (clue.features && clue.features.some(f => f.toLowerCase().includes(keyword)))
      )
    }

    if (filterValid.value !== 'all') {
      if (filterValid.value === 'valid') {
        result = result.filter(c => c.isValid && !c.isExcluded)
      } else if (filterValid.value === 'invalid') {
        result = result.filter(c => !c.isValid)
      } else if (filterValid.value === 'excluded') {
        result = result.filter(c => c.isExcluded)
      }
    }

    if (filterPetId.value) {
      result = result.filter(c => c.petId === filterPetId.value)
    }

    if (sortBy.value === 'latest') {
      result.sort((a, b) => dayjs(b.time).valueOf() - dayjs(a.time).valueOf())
    } else if (sortBy.value === 'matchScore') {
      result.sort((a, b) => {
        const scoreA = a.matchScore || 0
        const scoreB = b.matchScore || 0
        return scoreB - scoreA
      })
    }

    return result
  })

  const validClues = computed(() => clues.value.filter(c => c.isValid && !c.isExcluded))
  const unassociatedClues = computed(() => clues.value.filter(c => !c.petId))

  function addClue(clueData) {
    const newClue = {
      id: `clue_${Date.now()}`,
      ...clueData,
      isValid: true,
      isExcluded: false,
      matchScore: null,
      createdAt: dayjs().format('YYYY-MM-DD HH:mm')
    }
    clues.value.unshift(newClue)
    return newClue
  }

  function updateClue(clueId, updates) {
    const index = clues.value.findIndex(c => c.id === clueId)
    if (index !== -1) {
      clues.value[index] = { ...clues.value[index], ...updates }
    }
  }

  function associateClue(clueId, petId) {
    updateClue(clueId, { petId })
  }

  function markAsInvalid(clueId) {
    updateClue(clueId, { isValid: false })
  }

  function markAsExcluded(clueId) {
    updateClue(clueId, { isExcluded: true })
  }

  function restoreClue(clueId) {
    updateClue(clueId, { isValid: true, isExcluded: false })
  }

  function getClueById(clueId) {
    return clues.value.find(c => c.id === clueId)
  }

  function getCluesByPetId(petId) {
    return clues.value.filter(c => c.petId === petId)
  }

  function setSearchKeyword(keyword) {
    searchKeyword.value = keyword
  }

  function setFilterValid(valid) {
    filterValid.value = valid
  }

  function setFilterPetId(petId) {
    filterPetId.value = petId
  }

  function setSortBy(sort) {
    sortBy.value = sort
  }

  function calculateMatchScore(clue, pet) {
    if (!clue || !pet) return 0

    let score = 0
    const maxScore = 100

    const locationScore = calculateLocationMatch(clue.location, pet.lostLocation)
    score += locationScore * 0.3

    const timeScore = calculateTimeMatch(clue.time, pet.lostTime)
    score += timeScore * 0.25

    const featureScore = calculateFeatureMatch(clue.features, pet.features, clue.description, pet.description)
    score += featureScore * 0.45

    return Math.min(Math.round(score), maxScore)
  }

  function calculateLocationMatch(clueLocation, petLocation) {
    if (!clueLocation || !petLocation) return 50

    const clueKeywords = extractLocationKeywords(clueLocation)
    const petKeywords = extractLocationKeywords(petLocation)

    const matches = clueKeywords.filter(k => petKeywords.includes(k))
    if (matches.length === 0) return 20
    if (matches.length >= petKeywords.length) return 100
    return 50 + (matches.length / Math.max(petKeywords.length, 1)) * 50
  }

  function extractLocationKeywords(location) {
    const patterns = [
      /小区|花园|广场|公园|商场|超市|便利店|学校|医院|银行|车站|机场|地铁站|公交站/g,
      /[一二三四五六七八九十]+号楼?/g,
      /[东西南北]+门?/g,
      /附近|周边|对面|旁边/g
    ]

    const keywords = []
    patterns.forEach(pattern => {
      const matches = location.match(pattern)
      if (matches) keywords.push(...matches)
    })

    return [...new Set(keywords)]
  }

  function calculateTimeMatch(clueTime, petTime) {
    if (!clueTime || !petTime) return 50

    const clueDate = dayjs(clueTime)
    const petDate = dayjs(petTime)

    const diffHours = Math.abs(clueDate.diff(petDate, 'hour'))

    if (diffHours <= 1) return 100
    if (diffHours <= 6) return 90
    if (diffHours <= 12) return 80
    if (diffHours <= 24) return 70
    if (diffHours <= 48) return 50
    if (diffHours <= 72) return 30
    return 10
  }

  function calculateFeatureMatch(clueFeatures, petFeatures, clueDesc, petDesc) {
    if (!clueFeatures && !clueDesc) return 50
    if (!petFeatures && !petDesc) return 50

    const allClueKeywords = []
    const allPetKeywords = []

    if (clueFeatures) allClueKeywords.push(...clueFeatures)
    if (petFeatures) allPetKeywords.push(...petFeatures)

    if (clueDesc) {
      const descKeywords = extractDescriptionKeywords(clueDesc)
      allClueKeywords.push(...descKeywords)
    }
    if (petDesc) {
      const descKeywords = extractDescriptionKeywords(petDesc)
      allPetKeywords.push(...descKeywords)
    }

    if (allClueKeywords.length === 0 || allPetKeywords.length === 0) return 50

    let matches = 0
    allClueKeywords.forEach(clueKeyword => {
      const matched = allPetKeywords.some(petKeyword => {
        return petKeyword.includes(clueKeyword) || clueKeyword.includes(petKeyword)
      })
      if (matched) matches++
    })

    const matchRate = matches / Math.max(allClueKeywords.length, 1)
    return Math.round(matchRate * 100)
  }

  function extractDescriptionKeywords(description) {
    const keywords = []
    const colorWords = /金黄色|灰蓝色|白色|黑色|棕色|灰色|黄色|红色|绿色|三色|双色/g
    const featureWords = /短腿|断尾|异瞳|伤疤|项圈|温顺|怕生|大屁股|体型大|体型小/g
    const breedWords = /金毛|英短|蓝猫|柯基|田园猫|中华田园/g

    const patterns = [colorWords, featureWords, breedWords]
    patterns.forEach(pattern => {
      const matches = description.match(pattern)
      if (matches) keywords.push(...matches)
    })

    return [...new Set(keywords)]
  }

  function findPotentialMatches(clueId) {
    const clue = getClueById(clueId)
    if (!clue) return []

    const missingPets = petsStore.missingPets
    const matches = missingPets.map(pet => {
      const score = calculateMatchScore(clue, pet)
      return {
        pet,
        clue,
        matchScore: score,
        matchedFeatures: getMatchedFeatures(clue, pet)
      }
    })

    matches.sort((a, b) => b.matchScore - a.matchScore)
    return matches.filter(m => m.matchScore >= 30)
  }

  function getMatchedFeatures(clue, pet) {
    const matched = []
    const clueFeatures = clue.features || []
    const petFeatures = pet.features || []

    clueFeatures.forEach(cf => {
      petFeatures.forEach(pf => {
        if (cf.includes(pf) || pf.includes(cf)) {
          if (!matched.includes(cf)) matched.push(cf)
        }
      })
    })

    return matched
  }

  function autoAssociateClues() {
    const unassociated = unassociatedClues.value
    const associations = []

    unassociated.forEach(clue => {
      const matches = findPotentialMatches(clue.id)
      if (matches.length > 0 && matches[0].matchScore >= 60) {
        associateClue(clue.id, matches[0].pet.id)
        updateClue(clue.id, { matchScore: matches[0].matchScore })
        associations.push({
          clue,
          pet: matches[0].pet,
          score: matches[0].matchScore
        })
      }
    })

    return associations
  }

  return {
    clues,
    searchKeyword,
    filterValid,
    filterPetId,
    sortBy,
    filteredClues,
    validClues,
    unassociatedClues,
    addClue,
    updateClue,
    associateClue,
    markAsInvalid,
    markAsExcluded,
    restoreClue,
    getClueById,
    getCluesByPetId,
    setSearchKeyword,
    setFilterValid,
    setFilterPetId,
    setSortBy,
    calculateMatchScore,
    findPotentialMatches,
    autoAssociateClues
  }
})
