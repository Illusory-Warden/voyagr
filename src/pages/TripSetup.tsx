import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createFamily, createMember } from '@/lib/db';
import { useNavigate, useParams } from 'react-router-dom';
import { cn } from '@/lib/utils';

const familyColors = ['bg-family-1', 'bg-family-2', 'bg-family-3', 'bg-family-4', 'bg-family-5', 'bg-family-6', 'bg-family-7', 'bg-family-8'];

interface FamilySetup {
  name: string;
  colorIndex: number;
  members: string[];
}

export default function TripSetup() {
  const navigate = useNavigate();
  const { tripId } = useParams<{ tripId: string }>();
  const [families, setFamilies] = useState<FamilySetup[]>([{ name: '', colorIndex: 0, members: [''] }]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addFamily = () => {
    if (families.length < 8) {
      setFamilies([...families, { name: '', colorIndex: families.length, members: [''] }]);
    }
  };

  const updateFamilyName = (index: number, name: string) => {
    const updated = [...families];
    updated[index].name = name;
    setFamilies(updated);
  };

  const addMember = (familyIndex: number) => {
    const updated = [...families];
    updated[familyIndex].members.push('');
    setFamilies(updated);
  };

  const updateMember = (familyIndex: number, memberIndex: number, name: string) => {
    const updated = [...families];
    updated[familyIndex].members[memberIndex] = name;
    setFamilies(updated);
  };

  const handleSubmit = async () => {
    if (!tripId) return;
    setIsSubmitting(true);

    try {
      for (const family of families) {
        if (!family.name.trim()) continue;
        const createdFamily = await createFamily({
          name: family.name.trim(),
          colorIndex: family.colorIndex,
          tripId,
        });
        for (const memberName of family.members) {
          if (!memberName.trim()) continue;
          await createMember({
            name: memberName.trim(),
            familyId: createdFamily.id,
            tripId,
          });
        }
      }
      navigate(`/trip/${tripId}`);
    } catch (error) {
      console.error('Failed to setup trip:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasValidData = families.some(f => f.name.trim() && f.members.some(m => m.trim()));

  return (
    <div className="min-h-screen bg-background safe-top safe-bottom">
      <header className="sticky top-0 z-30 glass border-b border-border/50">
        <div className="container flex items-center h-16 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft size={20} />
          </Button>
          <h1 className="text-lg font-bold ml-2">Add Travelers</h1>
        </div>
      </header>

      <main className="container px-4 py-6 pb-24">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <p className="text-muted-foreground">Add families and their members to split expenses.</p>

          {families.map((family, familyIndex) => (
            <motion.div
              key={familyIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: familyIndex * 0.1 }}
              className={cn('p-4 rounded-xl border-l-4 bg-card', `border-l-family-${(familyIndex % 8) + 1}`)}
              style={{ borderLeftColor: `hsl(var(--family-${(familyIndex % 8) + 1}))` }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={cn('w-8 h-8 rounded-full flex items-center justify-center', familyColors[familyIndex % 8])}>
                  <Users size={16} className="text-accent-foreground" />
                </div>
                <Input
                  placeholder="Family name (e.g., Smiths)"
                  value={family.name}
                  onChange={(e) => updateFamilyName(familyIndex, e.target.value)}
                  className="flex-1"
                />
              </div>

              <div className="space-y-2 ml-11">
                <Label className="text-sm text-muted-foreground">Members</Label>
                {family.members.map((member, memberIndex) => (
                  <Input
                    key={memberIndex}
                    placeholder={`Member ${memberIndex + 1}`}
                    value={member}
                    onChange={(e) => updateMember(familyIndex, memberIndex, e.target.value)}
                  />
                ))}
                <Button variant="ghost" size="sm" onClick={() => addMember(familyIndex)} className="w-full">
                  <Plus size={14} /> Add Member
                </Button>
              </div>
            </motion.div>
          ))}

          {families.length < 8 && (
            <Button variant="outline" className="w-full" onClick={addFamily}>
              <Plus size={16} /> Add Another Family
            </Button>
          )}
        </motion.div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t border-border safe-bottom">
        <Button className="w-full" size="lg" onClick={handleSubmit} disabled={!hasValidData || isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Start Trip'}
        </Button>
      </div>
    </div>
  );
}
