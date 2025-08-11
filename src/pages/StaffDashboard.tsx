import { useState, useEffect } from 'react'
import { Search, User, Video, FileText, Eye, Upload, Trash2, X } from 'lucide-react'
import VimeoManager from '../components/VimeoManager'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'

type Player = {
  id: string
  name: string
  email: string
  identifiant: string
  createdAt: string
}

type ContentForm = {
  title: string
  description: string
  type: 'video' | 'document'
  date: string
  url: string
}

export default function StaffDashboard() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<'players' | 'content' | 'vimeo'>('players')

  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null)
  const [viewMode, setViewMode] = useState<'list' | 'player'>('list')

  // Modals pour ajout/suppression de contenu
  const [showAddModal, setShowAddModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const [contentForm, setContentForm] = useState<ContentForm>({
    title: '',
    description: '',
    type: 'video',
    date: '',
    url: '',
  })
  const [deleteContentId, setDeleteContentId] = useState('')

  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        setError(null)
        setLoading(true)
        const { data, error } = await supabase
          .from('utilisateurs')
          .select('id, nom_complet, email, identifiant, created_at, role')
          .eq('role', 'player')
          .order('created_at', { ascending: false })

        if (error) throw error

        const mapped: Player[] = (data || []).map((row: any) => ({
          id: row.id,
          name: row.nom_complet || 'Unknown',
          email: row.email || '',
          identifiant: row.identifiant || '',
          createdAt: row.created_at ? new Date(row.created_at).toLocaleDateString() : 'N/A',
        }))

        setPlayers(mapped)
      } catch (e: any) {
        setError(e.message || 'Erreur lors du chargement des joueurs')
      } finally {
        setLoading(false)
      }
    }

    fetchPlayers()
  }, [])

  const filteredPlayers = players.filter((p) => {
    const q = searchTerm.toLowerCase()
    return (
      p.name.toLowerCase().includes(q) ||
      p.identifiant.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q)
    )
  })

  const handlePlayerSelect = (player: Player) => {
    setSelectedPlayer(player)
    setViewMode('player')
  }

  // Handlers Add/Delete Content (stubs à brancher plus tard avec Supabase)
  const handleOpenAdd = () => {
    setContentForm({
      title: '',
      description: '',
      type: 'video',
      date: '',
      url: '',
    })
    setShowAddModal(true)
  }

  const handleSubmitAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPlayer) return
    // TODO: Remplacer par un insert Supabase dans ta table "contenus"
    // Exemple cible:
    // const { error } = await supabase.from('contenus').insert({
    //   title: contentForm.title,
    //   description: contentForm.description,
    //   type: contentForm.type,
    //   date: contentForm.date,
    //   url: contentForm.url,
    //   assigned_to: selectedPlayer.id,
    //   is_private: false
    // })
    console.log('ADD CONTENT for player:', selectedPlayer.id, contentForm)
    setShowAddModal(false)
    alert('Contenu (fictif) ajouté. Branche le Supabase insert pour rendre ça réel.')
  }

  const handleOpenDelete = () => {
    setDeleteContentId('')
    setShowDeleteModal(true)
  }

  const handleSubmitDelete = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPlayer) return
    if (!deleteContentId.trim()) {
      alert('Entre un ID de contenu.')
      return
    }
    // TODO: Remplacer par un delete Supabase dans ta table "contenus"
    // Exemple cible:
    // const { error } = await supabase
    //   .from('contenus')
    //   .delete()
    //   .eq('id', deleteContentId)
    //   .eq('assigned_to', selectedPlayer.id)
    console.log('DELETE CONTENT id:', deleteContentId, 'for player:', selectedPlayer.id)
    setShowDeleteModal(false)
    alert('Contenu (fictif) supprimé. Branche le Supabase delete pour rendre ça réel.')
  }

  const PlayerDetailView = () => {
    if (!selectedPlayer) return null
    return (
      <div className="space-y-8 animate-fade-in">
        {/* Player Header */}
        <div className="bg-gradient-to-r from-club-red to-club-red-light rounded-2xl p-8 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="w-20 h-20 rounded-full border-4 border-white shadow-lg bg-white bg-opacity-20 flex items-center justify-center">
                <span className="text-white font-bold text-2xl">
                  {selectedPlayer.name.split(' ').map((n) => n[0]).join('')}
                </span>
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">{selectedPlayer.name}</h1>
                <div className="flex flex-wrap items-center gap-2 text-red-100">
                  <span>ID: {selectedPlayer.id}</span>
                  <span>•</span>
                  <span>Email: {selectedPlayer.email}</span>
                  <span>•</span>
                  <span>@{selectedPlayer.identifiant}</span>
                  <span>•</span>
                  <span>Created: {selectedPlayer.createdAt}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleOpenAdd}
                className="bg-white text-club-red hover:bg-red-50 px-4 py-2 rounded-lg transition-all duration-200 flex items-center"
                title="Add content for this player"
              >
                <Upload className="w-4 h-4 mr-2" />
                Add Content
              </button>
              <button
                onClick={handleOpenDelete}
                className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-lg transition-all duration-200 flex items-center"
                title="Delete a content by ID"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Content
              </button>
              <button
                onClick={() => setViewMode('list')}
                className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-lg transition-all duration-200"
              >
                Back to List
              </button>
            </div>
          </div>
        </div>

        {/* Player Information Card */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Player Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">Full Name:</span>
              <span className="ml-2 text-gray-900">{selectedPlayer.name}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Username:</span>
              <span className="ml-2 text-gray-900">@{selectedPlayer.identifiant}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Email:</span>
              <span className="ml-2 text-gray-900">{selectedPlayer.email}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Status:</span>
              <span className="ml-2 inline-flex px-3 py-1 text-sm font-medium bg-green-100 text-green-800 rounded-full">
                Active
              </span>
            </div>
          </div>
        </div>

        {/* Player Content by Season Month */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900">Player Content</h2>
          <div className="text-center py-12">
            <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No content assigned</h3>
            <p className="text-gray-600">
              Content will appear here when uploaded and assigned to {selectedPlayer.name}
            </p>
          </div>
        </div>

        {/* ADD CONTENT MODAL */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Add Content for {selectedPlayer.name}</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmitAdd} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                  <input
                    type="text"
                    value={contentForm.title}
                    onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })}
                    required
                    className="input-field"
                    placeholder="Enter content title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={contentForm.description}
                    onChange={(e) => setContentForm({ ...contentForm, description: e.target.value })}
                    rows={3}
                    className="input-field resize-vertical"
                    placeholder="Enter description"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
                    <select
                      value={contentForm.type}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, type: e.target.value as 'video' | 'document' })
                      }
                      required
                      className="input-field"
                    >
                      <option value="video">Video</option>
                      <option value="document">Document</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date *</label>
                    <input
                      type="date"
                      value={contentForm.date}
                      onChange={(e) => setContentForm({ ...contentForm, date: e.target.value })}
                      required
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">URL (Drive/Vimeo/etc.)</label>
                  <input
                    type="url"
                    value={contentForm.url}
                    onChange={(e) => setContentForm({ ...contentForm, url: e.target.value })}
                    className="input-field"
                    placeholder="https://..."
                  />
                </div>

                <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                  Assigned To: <span className="font-medium">{selectedPlayer.name}</span> (ID: {selectedPlayer.id})
                </div>

                <div className="flex space-x-3 pt-4">
                  <button type="submit" className="btn-primary flex-1">
                    <Upload className="w-4 h-4 mr-2" />
                    Add Content
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="btn-outline flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* DELETE CONTENT MODAL */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Delete Content</h3>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmitDelete} className="space-y-4">
                <p className="text-sm text-gray-700">
                  Entre l’ID du contenu à supprimer pour <span className="font-medium">{selectedPlayer.name}</span>.
                </p>
                <input
                  type="text"
                  value={deleteContentId}
                  onChange={(e) => setDeleteContentId(e.target.value)}
                  className="input-field"
                  placeholder="content_id"
                  required
                />

                <div className="flex space-x-3 pt-2">
                  <button type="submit" className="btn-primary flex-1">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDeleteModal(false)}
                    className="btn-outline flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    )
  }

  if (viewMode === 'player') {
    return <PlayerDetailView />
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-club-black to-club-black-light rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Staff Dashboard</h1>
            <p className="text-gray-300">Manage and monitor all player content and performance</p>
          </div>
          <div className="hidden md:block">
            <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg max-w-md">
        <button
          onClick={() => setActiveTab('players')}
          className={`flex-1 py-3 px-4 rounded-md font-medium transition-all duration-200 ${
            activeTab === 'players' ? 'bg-white text-club-red shadow-md' : 'text-gray-600 hover:text-club-red'
          }`}
        >
          <User className="w-4 h-4 mr-2 inline" />
          Players
        </button>
        <button
          onClick={() => setActiveTab('content')}
          className={`flex-1 py-3 px-4 rounded-md font-medium transition-all duration-200 ${
            activeTab === 'content' ? 'bg-white text-club-red shadow-md' : 'text-gray-600 hover:text-club-red'
          }`}
        >
          <FileText className="w-4 h-4 mr-2 inline" />
          All Content
        </button>
        <button
          onClick={() => setActiveTab('vimeo')}
          className={`flex-1 py-3 px-4 rounded-md font-medium transition-all duration-200 ${
            activeTab === 'vimeo' ? 'bg-white text-club-red shadow-md' : 'text-gray-600 hover:text-club-red'
          }`}
        >
          <Video className="w-4 h-4 mr-2 inline" />
          Vimeo Library
        </button>
      </div>

      {/* Vimeo Tab */}
      {activeTab === 'vimeo' && (
        <VimeoManager mode="user" userRole="staff" userId={user?.id} />
      )}

      {/* Content Tab */}
      {activeTab === 'content' && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900">Content Management</h2>
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Content Management</h3>
            <p className="text-gray-600">Content management functionality will be implemented with Supabase Storage</p>
          </div>
        </div>
      )}

      {/* Players Tab */}
      {activeTab === 'players' && (
        <>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Players Management</h2>
            <span className="text-sm text-gray-600">
              {loading ? 'Loading…' : `${filteredPlayers.length} players`}
            </span>
          </div>

          {/* Erreur éventuelle */}
          {error && (
            <div className="p-3 rounded bg-red-50 text-red-700 text-sm mb-4">
              {error}
            </div>
          )}

          {/* Search */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search players by name, email, or username…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
                autoComplete="off"
              />
            </div>
          </div>

          {/* Players List */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-club-red mx-auto mb-4"></div>
              <p className="text-gray-600">Chargement des joueurs…</p>
            </div>
          ) : filteredPlayers.length === 0 ? (
            <div className="text-center py-12">
              <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? 'No players found' : 'No players yet'}
              </h3>
              <p className="text-gray-600">
                {searchTerm ? 'Try adjusting your search criteria' : 'Players will appear here when created by administrators'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPlayers.map((player) => (
                <div key={player.id} className="card group cursor-pointer" onClick={() => handlePlayerSelect(player)}>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-16 h-16 bg-club-red rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-lg">
                        {player.name.split(' ').map((n) => n[0]).join('')}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 group-hover:text-club-red transition-colors">
                        {player.name}
                      </h3>
                      <p className="text-sm text-gray-600">@{player.identifiant}</p>
                      <p className="text-xs text-gray-500">{player.email}</p>
                      <p className="text-xs text-gray-400">Created: {player.createdAt}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 bg-green-100 text-green-800 px-2 py-1 rounded-full">
                      Active
                    </span>
                    <button className="btn-primary py-1 px-3 text-sm group-hover:scale-105 transition-transform">
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
